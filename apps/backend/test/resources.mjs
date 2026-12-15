import { Test } from '@nestjs/testing';
import { AppModule } from '../dist/app.module.js';
import { DatabaseService } from '../dist/database/service/database.service.js';
import request from 'supertest';
import { hash } from 'argon2';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
const schema = 'test_' + randomUUID().replaceAll('-', '');
const url = new URL(process.env.DATABASE_URL);
if (url.hostname !== '127.0.0.1') throw Error('Local tests only');
const db = new pg.Client({ connectionString: url.href });
await db.connect();
await db.query('CREATE SCHEMA ' + schema);
let app;
try {
  await db.query('SET search_path TO ' + schema);
  for (const file of fs
    .readdirSync('migrations')
    .filter((f) => f.endsWith('.sql'))
    .sort())
    await db.query(fs.readFileSync('migrations/' + file, 'utf8'));
  url.searchParams.set('options', '-c search_path=' + schema);
  process.env.DATABASE_URL = url.href;
  const password = 'example-test-password';
  await db.query(
    "INSERT INTO auth_users(phone_number,firstname,lastname,roles,password_hash) VALUES('+989121111111','Test','Test',ARRAY['admin','business'],$1)",
    [await hash(password)],
  );
  const mod = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = mod.createNestApplication();
  await app.init();
  const a = request.agent(app.getHttpServer());
  function call(method, path, body, status = 200) {
    return a[method]('/api/v1/' + path)
      .set('X-Gym4Me-Auth', '1')
      .send(body)
      .expect(status)
      .then((r) => r.body);
  }
  for (const p of ['admin', 'business'])
    await call('post', p + '/auth/login', {
      phoneNumber: '09121111111',
      password,
    });
  const base = 'admin/resources/locations/';
  await call('get', 'admin/operations', undefined, 403);
  await db.query("UPDATE auth_users SET admin_profile='super'");
  const admin = await call('get', 'admin/operations');
  assert.equal(admin.profiles.length, 8);
  const second = (
    await db.query(
      "INSERT INTO auth_users(phone_number,firstname,lastname,roles) VALUES('+989123333333','B','C',ARRAY['user']) RETURNING id",
    )
  ).rows[0];
  await call('patch', 'admin/operations/users/' + second.id, { blocked: true });
  assert.equal((await call('get', 'admin/overview')).blocked, '1');
  await call('patch', 'admin/operations/users/' + second.id, {
    blocked: false,
  });
  const p = await call('post', base + 'province', { name: 'P' }, 201);
  const path = base + 'province/' + p.id;
  const sheet = await a
    .get('/api/v1/' + base + 'province/export')
    .buffer(true)
    .parse((res, done) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => done(null, Buffer.concat(chunks)));
    })
    .expect(200);
  await a
    .post('/api/v1/admin/resources/sports/categories/import')
    .set('X-Gym4Me-Auth', '1')
    .attach('file', sheet.body, 'test.xlsx')
    .expect(201);
  await call('patch', base + 'province/reorder', { ids: [p.id] });
  await call(
    'post',
    base + 'province/bulk',
    { ids: [p.id], action: 'deactivate' },
    201,
  );
  await call(
    'post',
    base + 'province/bulk',
    { ids: [p.id], action: 'activate' },
    201,
  );
  await call('patch', path.replace('admin', 'business'), { name: 'X' }, 404);
  const city = await call(
    'post',
    base + 'city',
    { name: 'C', parentId: p.id },
    201,
  );
  assert.equal((await call('get', path + '/cities')).meta.total, 1);
  await call('delete', path, undefined, 409);
  const item = base + 'city/' + city.id;
  await call('patch', item + '/deactivate');
  await call('patch', item + '/activate');
  await call('delete', item);
  await call('post', item + '/restore', {}, 201);
  await call('delete', item);
  await call('delete', item + '/hard-delete');
  const bytes = await sharp({
    create: { width: 10, height: 10, channels: 3, background: 'red' },
  })
    .png()
    .toBuffer();
  const upload = await a
    .post('/api/v1/admin/media/upload')
    .set('X-Gym4Me-Auth', '1')
    .attach('file', bytes, 'a.png')
    .expect(201);
  const media = 'admin/media/' + upload.body.id;
  await call('get', media + '/download');
  await call('patch', path, { imageId: upload.body.id });
  await call('delete', media, undefined, 409);
  await call('patch', path, { imageId: null });
  await call('delete', media);
  await call('delete', media + '/hard-delete');
  console.log('Resource and media checks passed');
} finally {
  await app?.close();
  await db.query('DROP SCHEMA ' + schema + ' CASCADE');
  await db.end();
}
