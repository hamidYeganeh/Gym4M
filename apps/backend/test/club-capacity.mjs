import { testCommunity } from './community.mjs';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import pg from 'pg';
import { DatabaseService } from '../dist/database/service/database.service.js';
import { SlotsService } from '../dist/businesses/service/slots.service.js';
import { ClubsService } from '../dist/businesses/service/clubs.service.js';
import { PaymentsService } from '../dist/payments/service/payments.service.js';

const url = new URL(process.env.DATABASE_URL);
assert.equal(url.hostname, '127.0.0.1');
const schema = 'club_test_' + randomUUID().replaceAll('-', '');
const client = new pg.Client({ connectionString: url.href });
await client.connect();
await client.query('CREATE SCHEMA ' + schema);
url.searchParams.set('options', '-c search_path=' + schema);
process.env.DATABASE_URL = url.href;
const db = new DatabaseService();
try {
  await client.query('SET search_path TO ' + schema);
  for (const file of fs
    .readdirSync('migrations')
    .filter((f) => f.endsWith('.sql'))
    .sort())
    await client.query(fs.readFileSync('migrations/' + file, 'utf8'));
  const { rows: users } = await client.query(
    "INSERT INTO auth_users(firstname,lastname,phone_number,roles) SELECT 'Test','User','+98900000000'||n::text,ARRAY['business','user'] FROM generate_series(1,6) n RETURNING id",
  );
  const owner = { id: users[0].id, admin: false };
  const clubs = new ClubsService(db);
  const sport = (
    await client.query(
      "INSERT INTO resources(kind,name,active) VALUES('sports/disciplines','Test sport',true) RETURNING id",
    )
  ).rows[0];
  const club = await clubs.save(owner, {
    profile: {
      name: 'Demo',
      type: 'gym',
      phone: '09000000001',
      description: '',
      province: 'Tehran',
      city: 'Tehran',
      district: '',
      neighborhood: '',
      address: 'Test street',
      lat: 35.7,
      lng: 51.4,
      sports: [sport.id],
      facilities: [],
      equipment: [],
      services: [],
      branches: [],
      hours: Array.from({ length: 7 }, () => ({
        closed: false,
        open: '00:00',
        close: '23:59',
      })),
      holidays: '',
      logo: null,
      cover: null,
      gallery: [],
      documents: [],
    },
  });
  await clubs.change(owner, club.id, { action: 'submit', version: 1 });
  await assert.rejects(
    clubs.change(owner, club.id, { action: 'approve', version: 2 }),
    { status: 403 },
  );
  await clubs.change({ admin: true, id: users[5].id }, club.id, {
    action: 'approve',
    version: 2,
  });
  assert.equal((await clubs.details(owner, club.id)).status, 'active');
  assert.equal(
    (
      await client.query(
        'SELECT count(*)::int AS n FROM club_alerts WHERE user_id=$1',
        [owner.id],
      )
    ).rows[0].n,
    1,
  );
  const slots = new SlotsService(db, clubs);
  const slot = await slots.create(owner, club.id, {
    starts: new Date(Date.now() + 3600000).toISOString(),
    ends: new Date(Date.now() + 7200000).toISOString(),
    price: 2000,
    capacity: 1,
  });
  const results = await Promise.allSettled(
    users.slice(1).map((u) => slots.reserve(u.id, club.id, slot.id)),
  );
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  for (const r of results)
    if (r.status === 'rejected') assert.equal(r.reason.status, 409);
  assert.equal((await clubs.details(owner, club.id)).slots[0].booked, 1);
  await slots.cancel(owner, club.id, slot.id);
  assert.equal(
    (await clubs.details(owner, club.id)).bookings[0].cancelled,
    true,
  );
  assert.equal((await clubs.list(owner))[0].bookings, 0);
  console.log('Concurrent booking and cancellation checks passed');
  process.env.PAYMENT_PROVIDER = 'saman';
  process.env.BUSINESS_COMMISSION_BPS = '500';
  const payments = new PaymentsService(db, {
    configuration: () => ({
      callback: new URL('https://example.invalid/callback'),
      pay: new URL('https://example.invalid/pay'),
    }),
    token: async () => randomUUID(),
    verify: async (ref, order, amount) =>
      ref === 'ok-' + order && amount === '20000',
  });
  const athlete = users[1].id;
  const receptionist = { id: users[2].id, admin: false };
  await assert.rejects(clubs.details(receptionist, club.id), { status: 404 });
  await slots.reception(owner, club.id, {
    action: 'staff',
    level: 'reception',
    phone: '09000000003',
  });
  const next = await slots.create(owner, club.id, {
    starts: new Date(Date.now() + 600000).toISOString(),
    ends: new Date(Date.now() + 1800000).toISOString(),
    price: 2000,
    capacity: 2,
  });
  await assert.rejects(slots.cancel(receptionist, club.id, next.id), {
    status: 404,
  });
  async function pay(user) {
    const { id } = await slots.reserve(user, club.id, next.id);
    const mine = async () => (await slots.mine(user)).find((b) => b.id === id);
    assert.equal((await mine()).ticket, null);
    await assert.rejects(payments.checkout(owner.id, id), { status: 404 });
    const order = await payments.checkout(user, id);
    const key = new URL(order.fields.RedirectURL).searchParams.get('key');
    const data = { ResNum: order.orderId, State: 'OK', RefNum: 'wrong' };
    assert.equal((await payments.callback(key, data)).status, 'unconfirmed');
    data.RefNum = 'ok-' + order.orderId;
    for (let i = 0; i < 2; i++)
      assert.equal((await payments.callback(key, data)).status, 'paid');
    assert.ok((await mine()).ticket);
    return { id, mine, order: order.orderId };
  }
  const a = await pay(athlete);
  const admit = () =>
    slots.reception(receptionist, club.id, { action: 'admit', ticket });
  const { ticket } = await a.mine();
  await admit();
  assert.ok((await a.mine()).admitted);
  assert.equal((await a.mine()).ticket, null);
  await assert.rejects(admit, { status: 409 });
  assert.equal((await a.mine()).cancellable, false);
  assert.equal(
    (
      await client.query(
        'SELECT count(*)::int AS n FROM club_alerts WHERE user_id=$1',
        [athlete],
      )
    ).rows[0].n >= 2,
    true,
  );
  await assert.rejects(slots.release(athlete, a.id), { status: 404 });
  assert.deepEqual(await payments.ledger(receptionist.id, false), []);
  assert.equal((await payments.ledger(owner.id, false))[0].fee, '1000');
  const b = await pay(users[3].id);
  await slots.release(users[3].id, b.id);
  assert.equal((await b.mine()).payment, 'refund_due');
  await payments.reconcile(users[4].id, b.order, {
    action: 'refunded',
    receipt: 'test-refund',
  });
  assert.equal((await b.mine()).payment, 'refunded');
  await assert.rejects(payments.requestPayout(owner.id, a.order), {
    status: 409,
  });
  await client.query(
    "UPDATE club_slots SET starts=now()-interval '2 hours',ends=now()-interval '1 hour' WHERE id=$1",
    [next.id],
  );
  await payments.requestPayout(owner.id, a.order);
  await payments.reconcile(users[4].id, a.order, {
    action: 'settled',
    receipt: 'test-transfer',
  });
  assert.equal((await a.mine()).payment, 'settled');
  await testCommunity({ db, client, users, owner, club, slots, payments });
  console.log('Payment, admission, refund and settlement checks passed');
} finally {
  await db.onModuleDestroy();
  await client.query('DROP SCHEMA ' + schema + ' CASCADE');
  await client.end();
}
