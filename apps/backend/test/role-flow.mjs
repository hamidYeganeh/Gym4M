import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { hash } from 'argon2';
import { AppModule } from '../dist/src/app.module.js';
import { DatabaseService } from '../dist/src/database/service/database.service.js';
import { DeliveryService } from '../dist/src/roles/service/delivery.service.js';
const pg = new PGlite();
for (const file of ['001-auth', '002-roles'])
  await pg.exec(fs.readFileSync('migrations/' + file + '.sql', 'utf8'));
const password = 'example-test-password';
await pg.query(
  "INSERT INTO auth_users(username,phone_number,firstname,lastname,birthdate,roles,password_hash) VALUES ('admin','+989123456780','A','B','1990-01-01',ARRAY['admin'],$1),(null,'+989123456789','C','D','1990-01-01',ARRAY['user'],null)",
  [await hash(password)],
);
const wrap = (c) => ({
  query: async (...a) => {
    const r = await c.query(...a);
    return { ...r, rowCount: r.rows.length || r.affectedRows };
  },
});
const db = {
  database: () => wrap(pg),
  transaction: (f) => pg.transaction((tx) => f(wrap(tx))),
};
Object.assign(process.env, {
  AUTH_JWT_SECRET: 'x'.repeat(40),
  AUTH_OTP_SECRET: 'y'.repeat(40),
  KAVENEGAR_API_KEY: 'fake',
  AUTH_INSECURE_LOCAL_COOKIE: 'true',
  BUSINESS_SIGN_IN_URL: 'https://example.test',
  PUSH_WEBHOOK_URL: 'https://push.test',
  PUSH_WEBHOOK_TOKEN: 'fake',
});
delete process.env.DATABASE_URL;
let code,
  failSms = true;
global.fetch = async (url, opts) => {
  if (url.includes('sms/send') && failSms)
    return new Response(null, { status: 503 });
  if (url.includes('lookup')) code = opts.body.get('token');
  return Response.json({ return: { status: 200 } });
};
const mod = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(DatabaseService)
  .useValue(db)
  .compile();
const app = mod.createNestApplication();
await app.init();
const agent = () => request.agent(app.getHttpServer());
const admin = agent(),
  user = agent(),
  biz = agent();
const send = async (a, path, body, status = 200, verb = 'post') => {
  const r = await a[verb]('/api/v1/' + path)
    .set('X-Gym4Me-Auth', '1')
    .send(body);
  console.log(path, r.status);
  assert.equal(r.status, status, JSON.stringify(r.body));
  return r.body;
};
const phoneNumber = '09123456789';
async function otp(a, role) {
  const path = role + '/auth/otp';
  const { challengeId } = await send(a, path, { phoneNumber }, 202);
  const result = await send(a, path + '/confirm', { challengeId, code });
  await send(a, path + '/confirm', { challengeId, code }, 401);
  await pg.exec('delete from auth_rate_events');
  return result;
}
await send(admin, 'admin/auth/login', { username: 'Admin', password });
await otp(user, 'account');
await send(user, 'admin/users', undefined, 401, 'get');
const users = await send(
  admin,
  'admin/users?pageSize=1&role=user&search=09123456789',
  undefined,
  200,
  'get',
);
assert.equal(users.total, 1);
const profile = await send(
  admin,
  'admin/users/' + users.items[0].id,
  undefined,
  200,
  'get',
);
assert.equal(profile.birthdate, '1990-01-01');
assert.equal(profile.phoneNumber, '+989123456789');
assert.equal('password_hash' in profile, false);
await send(admin, 'admin/users/roles', undefined, 200, 'get');
await send(admin, 'admin/users?pageSize=101', undefined, 400, 'get');
await send(user, 'admin/users/roles', undefined, 401, 'get');
const body = {
  role: 'business',
  info: { phoneNumber, name: 'Gym', description: 'Test' },
};
const apply = () => send(user, 'account/roles', body, 201);
const first = await apply();
await send(user, 'account/roles', body, 409);
const review = (id, status, reason, expected = 200) =>
  send(admin, 'admin/users/roles/' + id, { status, reason }, expected, 'patch');
await review(first.id, 'rejected', '  ', 400);
await review(first.id, 'rejected', 'Needs info');
const next = await apply();
await review(next.id, 'accepted');
await review(next.id, 'rejected', 'late', 409);
assert.equal(
  (await send(user, 'account/notifications', undefined, 200, 'get')).length,
  2,
);
await app.get(DeliveryService).deliver();
assert.equal(
  (
    await pg.query(
      'select * from notification_deliveries where delivered_at is null',
    )
  ).rows.length,
  2,
);
failSms = false;
await pg.exec('update notification_deliveries set next_attempt=now()');
await app.get(DeliveryService).deliver();
assert.equal(
  (
    await pg.query(
      'select * from notification_deliveries where delivered_at is not null',
    )
  ).rows.length,
  4,
);
assert.equal((await otp(biz, 'business')).needsPasswordSetup, true);
await send(biz, 'admin/users/roles', undefined, 401, 'get');
await send(biz, 'business/auth/set-password', { password });
await send(biz, 'business/auth/login', {
  phoneNumber: phoneNumber.slice(1),
  password,
});
const { challengeId } = await send(
  biz,
  'business/auth/forgot-password',
  { phoneNumber },
  202,
);
await send(
  biz,
  'business/auth/reset-password',
  { challengeId, code, newPassword: password + '2' },
  204,
);
await send(biz, 'business/auth/session', undefined, 401, 'get');
await send(biz, 'business/auth/login', {
  phoneNumber,
  password: password + '2',
});
await app.close();
await pg.close();
