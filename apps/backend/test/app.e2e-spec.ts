import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it.each(['admin', 'business'])(
    'rejects unauthenticated %s session requests',
    async (role) => {
      await request(app.getHttpServer())
        .get(`/api/v1/${role}/auth/session`)
        .expect(401);
    },
  );

  it.each(['admin', 'business'])(
    'rejects %s auth writes without the CSRF header',
    async (role) => {
      await request(app.getHttpServer())
        .post(`/api/v1/${role}/auth/login`)
        .send({ phoneNumber: '09123456789', password: 'example-password' })
        .expect(403);
    },
  );

  it.each(['otp', 'otp/confirm'])(
    'requires write protection for admin %s',
    async (path) => {
      await request(app.getHttpServer())
        .post('/api/v1/admin/auth/' + path)
        .expect(403);
    },
  );
  it.each(['account/notifications', 'admin/users/roles'])(
    'protects %s',
    async (path) => {
      await request(app.getHttpServer())
        .get('/api/v1/' + path)
        .expect(401);
    },
  );
  it('rejects anonymous applications', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/account/roles')
      .set('X-Gym4Me-Auth', '1')
      .expect(401);
  });
  it('requires a setup session', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/business/auth/set-password')
      .set('X-Gym4Me-Auth', '1')
      .send({ password: 'a-long-password' })
      .expect(401);
  });
  afterEach(async () => {
    await app.close();
  });
});
