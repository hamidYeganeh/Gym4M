import sharp from 'sharp';
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { hash } from 'argon2';
import { AppModule } from '../dist/app.module.js';
import { DatabaseService } from '../dist/database/service/database.service.js';
import { DeliveryService } from '../dist/roles/service/delivery.service.js';
const pg = new PGlite();
for (const file of [
  '001-auth',
  '002-roles',
  '003-catalog',
  '004-account',
  '005-resources',
  '006-operations',
  '007-user-profiles',
  '008-clubs',
  '009-club-documents',
  '010-payment',
  '011-payment-access',
  '012-reception',
  '013-alert-audience','014-club-services','015-engagement',
])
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
let rejectOtp=false;let code,
  failSms = true;
const received = new Map();
global.fetch = async (url, opts) => {
  if (opts.body?.get?.('template') === 'gym4merole' && failSms)
    return new Response(null, { status: 503 });
  if (url.includes('lookup')) {
    code = opts.body.get('token'); if(rejectOtp)return Response.json({return:{status:424}},{status:400})
    received.set(opts.body.get('receptor'), code);
  }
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
rejectOtp=true
await send(admin,'admin/auth/forgot-password',{phoneNumber:'09123456780'},503)
rejectOtp=false
await pg.exec('delete from auth_rate_events')
const reset=await send(admin,'admin/auth/forgot-password',{phoneNumber:'09123456780'},202)
const proof={...reset,code}
await send(admin,'admin/auth/reset/verify',proof)
await send(admin,'admin/auth/reset/verify',proof,401)
await send(admin,'admin/users',undefined,401,'get')
await send(admin,'admin/auth/set-password',{newPassword:password})
await send(admin,'admin/auth/set-password',{newPassword:password},401)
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
const input = {
  firstname: 'New',
  lastname: 'User',
  email: 'new@example.org',
  phoneNumber: '+989120000444',
  city: 'Tehran',
  country: 'Iran',
  address: '',
  postalCode: '',
  tags: ['gym'],
  avatarId: null,
};
await send(user, 'admin/users', input, 401);
await send(admin, 'admin/users', { ...input, roles: ['admin'] }, 400);
const created = await send(admin, 'admin/users', input, 201);
await send(admin, 'admin/users', input, 409);
const endpoint = 'admin/users/' + created.id;
await send(admin, endpoint, { ...input, city: 'Tabriz' }, 200, 'patch');
await send(
  admin,
  endpoint,
  { ...input, phoneNumber: '+989120000112' },
  409,
  'patch',
);
await send(admin, endpoint, { ...input, postalCode: '123' }, 400, 'patch');
const edited = await send(admin, endpoint, undefined, 200, 'get');
assert.equal(edited.city, 'Tabriz');
assert.deepEqual(edited.roles, ['user']);
assert.equal(edited.events.length, 2);
assert.equal(
  (
    await send(
      admin,
      'admin/users?status=active&sort=city&search=Tabriz',
      undefined,
      200,
      'get',
    )
  ).total,
  1,
);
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
await send(admin, endpoint + '/block', {}, 201);
await send(admin, endpoint + '/delete', {}, 201);
assert.equal(
  (await send(admin, 'admin/users?status=trash', undefined, 200, 'get')).total,
  1,
);
await send(admin, endpoint + '/restore', {}, 201);
assert.equal(
  (await send(admin, endpoint, undefined, 200, 'get')).blocked,
  true,
);
await pg.query(
  "INSERT INTO resources(id,name,kind) VALUES('b18419ad-2759-408a-a32e-90041ec14405','Gym','sports/disciplines')",
);
const clubBody = {
  profile: {
    name: 'Test Club',
    type: 'gym',
    description: '',
    phone: '123',
    province: 'Tehran',
    city: 'Tehran',
    address: 'Street',
    district: '',
    neighborhood: '',
    lat: 35,
    lng: 51,
    sports: ['b18419ad-2759-408a-a32e-90041ec14405'],
    facilities: [],
    equipment: [],
    services: [],
    branches: [],
    hours: Array.from({ length: 7 }, () => ({
      open: '08:00',
      close: '20:00',
      closed: false,
    })),
    holidays: '',
    logo: null,
    cover: null,
    gallery: [],
    documents: [],
  },
};
const file = await sharp({
  create: { width: 8, height: 8, channels: 3, background: 'blue' },
})
  .png()
  .toBuffer();
const docs = await biz
  .post('/api/v1/business/businesses/documents')
  .set('X-Gym4Me-Auth', '1')
  .attach('file', file, 'sample.png')
  .expect(201);
clubBody.profile.documents = [docs.body[0].id];
const club = await send(biz, 'business/businesses', clubBody, 201);
const manage = 'business/businesses/' + club.id;
const publicPath = 'discovery/club/' + club.id;
await send(user, publicPath, undefined, 404, 'get');
await send(biz, manage + '/status', { action: 'approve', version: 1 }, 403);
await send(biz, manage + '/status', { action: 'submit', version: 1 }, 201);
await send(
  admin,
  'admin/businesses/' + club.id + '/status',
  { action: 'approve', version: 2 },
  201,
);
assert.equal(
  'documents' in (await send(user, publicPath, undefined, 200, 'get')).profile,
  false,
);
assert.equal(
  (await send(user, 'discovery/club?city=Tehran', undefined, 200, 'get')).total,
  1,
);
const timing = {
  starts: new Date(Date.now() + 3600000).toISOString(),
  ends: new Date(Date.now() + 7200000).toISOString(),
  capacity: 1,
  price: 100,
};
const slot = await send(biz, manage + '/slots', timing, 201);
await send(biz, manage + '/slots', timing, 409);
const reserve = publicPath + '/slots/' + slot.id + '/bookings';
await send(agent(), reserve, {}, 401);
await pg.exec('delete from auth_rate_events');
await otp(user, 'account');
const reception = manage + '/reception';
const counter = { action: 'desk', phone: '09123456789', slot: slot.id };
await send(agent(), reception, counter, 401);
await send(biz, reception, counter, 201);
await send(biz, reception, counter, 409);
const walkin = (await send(biz, manage, undefined, 200, 'get')).bookings.find(
  (b) => b.desk,
);
assert.ok(walkin.ticket);
await send(biz, reception, { action: 'admit', ticket: walkin.ticket }, 409);
await send(biz, reception, { action: 'cancel', booking: walkin.id }, 201);
await send(biz, reception, { action: 'cancel', booking: walkin.id }, 409);
const booking = await send(user, reserve, {}, 201);
const originalFetch = global.fetch;
const gateway = 'https://sandbox.banktest.ir';
Object.assign(process.env, {
  BANKTEST_TOKEN_URL: gateway + '/token',
  BANKTEST_PAY_URL: gateway + '/pay',
  BANKTEST_VERIFY_URL: gateway + '/verify',
  BANKTEST_CALLBACK_URL: 'https://example.test/api/v1/payments/saman/callback',
  BANKTEST_TERMINAL_ID: '123',
});
let amount = 1,
  verified = 0;
global.fetch = async (url, opts) => {
  if (url.pathname === '/token') {
    assert.equal(opts.body.get('totalamount'), '1000');
    return new Response('<string>gateway-token-here</string>');
  }
  assert.equal(url.pathname, '/verify');
  verified++;
  return Response.json({
    Success: true,
    ResultCode: 0,
    TransactionDetail: {
      RefNum: 'gateway-ref',
      ResNum: '1',
      OriginalAmount: amount,
      TerminalNumber: 123,
    },
  });
};
process.env.BUSINESS_COMMISSION_BPS = '500';
const checkout = await send(user, 'payments/bookings/' + booking.id, {}, 201);
assert.equal(checkout.amountRial, 1000);
assert.equal(
  (await send(biz, 'business/payments', undefined, 200, 'get'))[0].fee,
  '50',
);
await send(biz, 'business/payments/' + checkout.orderId + '/request', {}, 409);
const cb =
  '/api/v1/payments/saman/callback' +
  new URL(checkout.fields.RedirectURL).search;
const notify = () =>
  request(app.getHttpServer())
    .post(cb)
    .type('form')
    .send({ State: 'OK', ResNum: checkout.orderId, RefNum: 'gateway-ref' })
    .expect(200);
assert.equal((await notify()).body.status, 'unconfirmed');
amount = 1000;
assert.equal((await notify()).body.status, 'paid');
assert.equal((await notify()).body.status, 'paid');
assert.equal(verified, 2);
global.fetch = originalFetch;
assert.equal(
  (await send(biz, 'business/payments', undefined, 200, 'get'))[0].status,
  'paid',
);

await send(user, reserve, {}, 409);
assert.equal(
  (await send(user, publicPath + '/slots', undefined, 200, 'get'))[0].available,
  0,
);
await send(user, 'discovery/bookings/' + booking.id + '/cancel', {}, 201);
assert.equal(
  (await send(user, publicPath + '/slots', undefined, 200, 'get'))[0].available,
  1,
);
await send(
  user,
  publicPath + '/images/' + docs.body[0].id,
  undefined,
  404,
  'get',
);
await admin
  .get('/api/v1/admin/businesses/documents/' + docs.body[0].id)
  .expect(200);
const other = agent();
await pg.query(
  "INSERT INTO auth_users(firstname,lastname,phone_number,roles,password_hash) VALUES('Other','Business','+989120000777',ARRAY['business'],$1)",
  [await hash(password)],
);
await send(other, 'business/auth/login', {
  phoneNumber: '09120000777',
  password,
});
await send(other, manage, undefined, 404, 'get');
await send(
  other,
  'business/businesses/documents/' + docs.body[0].id,
  undefined,
  404,
  'get',
);
await send(other, manage + '/slots', timing, 404);
await send(biz, manage + '/slots/' + slot.id + '/cancel', {}, 201);
assert.equal(
  (await send(user, publicPath + '/slots', undefined, 200, 'get')).length,
  0,
);
await pg.query(
  "UPDATE auth_users SET admin_profile='viewer' WHERE username='admin'",
);
await send(admin, 'admin/users', undefined, 200, 'get');
await send(admin, 'admin/users', input, 403);
await send(admin, endpoint + '/restore', {}, 403);
await send(
  admin,
  'admin/businesses/' + club.id + '/status',
  { action: 'suspend', version: 3, reason: 'test' },
  403,
);
await pg.query(
  "UPDATE auth_users SET admin_profile='admin' WHERE username='admin'",
);
const statusPath = 'admin/businesses/' + club.id + '/status';
await send(
  admin,
  statusPath,
  { action: 'suspend', version: 2, reason: 'test' },
  409,
);
await send(
  admin,
  statusPath,
  { action: 'suspend', version: 3, reason: 'test' },
  201,
);
await send(user, publicPath, undefined, 404, 'get');
await send(admin, statusPath, { action: 'activate', version: 4 }, 201);
await send(admin, statusPath, { action: 'delete', version: 5 }, 201);
await send(admin, statusPath, { action: 'restore', version: 6 }, 201);
assert.equal((await send(biz, manage, undefined, 200, 'get')).status, 'draft');
const day = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
const plan = {
  from: day,
  to: day,
  duration: 60,
  gap: 15,
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  capacity: 8,
  price: 50000,
  exclude: [],
  start: '08:00',
  end: '12:00',
  peakStart: '10:00',
  peakEnd: '12:00',
  peakPrice: 75000,
};
assert.equal(
  (await send(biz, 'business/payments', undefined, 200, 'get'))[0].status,
  'refund_due',
);
await send(biz, manage + '/status', { action: 'submit', version: 7 }, 201);
await send(admin, statusPath, { action: 'approve', version: 8 }, 201);
const preview = await send(biz, manage + '/slots/plan', plan, 201);
assert.equal(preview.items.length, 3);
assert.equal(preview.items[2].price, 75000);
await send(
  biz,
  manage + '/slots/plan',
  { ...plan, confirm: preview.digest },
  201,
);
await send(
  biz,
  manage + '/slots/plan',
  { ...plan, confirm: preview.digest },
  409,
);
assert.equal((await send(biz, manage + '/slots/plan', plan, 201)).conflicts, 3);
const ledgerPath = 'admin/payments/' + checkout.orderId + '/reconcile';
const refund = { action: 'refunded', receipt: 'banktest-refund-01' };
await send(admin, ledgerPath, refund, 403);
await pg.query(
  "UPDATE auth_users SET admin_profile='finance' WHERE username='admin'",
);
await send(admin, ledgerPath, refund, 201);
await send(admin, ledgerPath, refund, 409);
await pg.query(
  "UPDATE auth_users SET admin_profile='admin' WHERE username='admin'",
);
const timed = (
  await send(user, publicPath + '/slots', undefined, 200, 'get')
)[0];
const testReserve = publicPath + '/slots/' + timed.id + '/bookings';
const held = await send(user, testReserve, {}, 201);
await pg.query(
  "UPDATE club_bookings SET hold_until=now()-interval '1 minute' WHERE id=$1",
  [held.id],
);
assert.equal(
  (await send(user, publicPath + '/slots', undefined, 200, 'get'))[0].available,
  timed.capacity,
);
await send(user, 'payments/bookings/' + held.id, {}, 404);
await send(user, testReserve, {}, 201);
const staff = { action: 'staff', phone: '09120000777', level: 'reception' };
await send(biz, reception, staff, 201);
assert.equal(
  (await send(other, manage, undefined, 200, 'get')).canManage,
  false,
);
await send(other, manage + '/slots', timing, 404);
await send(other, reception, staff, 404);
assert.equal(
  (await send(other, 'business/payments', undefined, 200, 'get')).length,
  0,
);
const door = await send(
  biz,
  manage + '/slots',
  {
    ...timing,
    starts: new Date(Date.now() + 300000).toISOString(),
    ends: new Date(Date.now() + 1800000).toISOString(),
  },
  201,
);
await send(other, reception, { ...counter, slot: door.id }, 201);
const arrival = (
  await send(other, manage, undefined, 200, 'get')
).bookings.find((b) => b.desk && !b.cancelled);
await send(other, reception, { action: 'admit', ticket: arrival.ticket }, 201);
await send(other, reception, { action: 'admit', ticket: arrival.ticket }, 409);
await send(biz, reception, { action: 'cancel', booking: arrival.id }, 409);
await send(biz, manage + '/slots/' + door.id + '/cancel', {}, 409);
await send(biz, reception, { ...staff, level: 'remove' }, 201);
await send(other, manage, undefined, 404, 'get');
const past = (
  await pg.query(
    "INSERT INTO club_slots(club,starts,ends,capacity,price) VALUES($1,now()-interval '2 hours',now()-interval '1 hour',1,100) RETURNING id",
    [club.id],
  )
).rows[0];
const pastBooking = (
  await pg.query(
    'INSERT INTO club_bookings(slot,user_id) SELECT $1,user_id FROM club_bookings WHERE id=$2 RETURNING id',
    [past.id, held.id],
  )
).rows[0];
const payoutFixture = await pg.query(
  "INSERT INTO saman_payments(booking,amount,state,fee) VALUES($1,1000,'paid',50) RETURNING order_id",
  [pastBooking.id],
);
const payoutPath =
  'business/payments/' + payoutFixture.rows[0].order_id + '/request';
await send(other, payoutPath, {}, 409);
await send(biz, payoutPath, {}, 201);
await send(biz, payoutPath, {}, 409);
await pg.query(
  "UPDATE auth_users SET admin_profile='finance' WHERE username='admin'",
);
await send(
  admin,
  'admin/payments/' + payoutFixture.rows[0].order_id + '/reconcile',
  { action: 'settled', receipt: 'test-settlement' },
  201,
);
await pg.query(
  "UPDATE auth_users SET admin_profile='admin' WHERE username='admin'",
);
const root = 'admin/catalog';
const entry = {
  kind: 'province',
  title: 'Test',
  aliases: ['alias'],
  parents: [],
  attributes: {},
  position: 1,
  icon: '',
  active: true,
};
await send(user, root, entry, 401);
const { id: provinceId, ...province } = await send(admin, root, entry, 201);
await send(admin, root, entry, 409);
const city = { ...entry, kind: 'city', parents: [provinceId] };
const { id: cityId, ...saved } = await send(admin, root, city, 201);
await send(admin, root, { ...city, kind: 'neighborhood' }, 400);
await send(
  admin,
  root + '/' + provinceId,
  { ...province, active: false },
  409,
  'patch',
);
await send(
  admin,
  root + '/' + cityId,
  { ...saved, active: false },
  200,
  'patch',
);
await send(admin, root + '/' + cityId, saved, 409, 'patch');
assert.equal(
  (await send(admin, root + '/' + cityId + '/history', undefined, 200, 'get'))
    .length,
  2,
);
await send(
  admin,
  root,
  { ...entry, kind: 'amenity', attributes: { access: 'paid', fee: 0 } },
  400,
);
const athlete = agent();
const firstPhone = '09120000111',
  secondPhone = '09120000222';
const challenge = await send(
  athlete,
  'account/auth/otp',
  { phoneNumber: firstPhone },
  202,
);
const current = await send(athlete, 'account/auth/otp/confirm', {
  ...challenge,
  code,
});
assert.deepEqual(current.user.roles, ['user']);
await send(
  athlete,
  'account/profile',
  { firstname: 'Test', lastname: 'User', city: 'Test' },
  200,
  'patch',
);
const ticket = await send(
  athlete,
  'account/requests',
  { kind: 'export', details: 'test' },
  201,
);
await send(
  admin,
  'admin/account-requests/' + ticket.id,
  { status: 'completed', response: 'test' },
  200,
  'patch',
);
await send(athlete, 'account/phone', { phoneNumber: secondPhone }, 429);
await pg.exec(
  "update auth_rate_events set created_at=now()-interval '61 seconds'",
);
const change = await send(
  athlete,
  'account/phone',
  { phoneNumber: secondPhone },
  201,
);
const evidence = {
  ...change,
  oldCode: received.get(firstPhone),
  newCode: received.get(secondPhone),
};
await send(
  athlete,
  'account/phone/confirm',
  { ...evidence, newCode: evidence.newCode === '000000' ? '111111' : '000000' },
  401,
);
await send(athlete, 'account/phone/confirm', evidence, 201);
await send(athlete, 'account/profile', undefined, 401, 'get');
await pg.exec('delete from auth_rate_events');
const login = await send(
  athlete,
  'account/auth/otp',
  { phoneNumber: '+989120000222' },
  202,
);
assert.equal(
  (await send(athlete, 'account/auth/otp/confirm', { ...login, code })).user.id,
  current.user.id,
);
assert.equal(
  (await send(athlete, 'account/profile', undefined, 200, 'get')).requests[0]
    .status,
  'completed',
);
await send(athlete, 'account/logout-all', {}, 201);
await send(athlete, 'account/profile', undefined, 401, 'get');
await app.close();
await pg.close();
