import { EngagementService } from '../dist/community/service/engagement.service.js';
import assert from 'node:assert/strict';
import { RefundsService } from '../dist/payments/service/refunds.service.js';
import { randomUUID } from 'node:crypto';
import { CommunityActions } from '../dist/community/service/actions.service.js';
import { CommunityQueries } from '../dist/community/service/queries.service.js';
import { MaintenanceService } from '../dist/database/service/maintenance.service.js';
import { DiscoveryService } from '../dist/businesses/service/discovery.service.js';
export async function testCommunity({
  db,
  client,
  users,
  owner,
  club,
  slots,
  payments,
}) {
  const act = new CommunityActions(db),
    read = new CommunityQueries(db);
  const id = club.id,
    user = users[1].id,
    coach = users[2].id,
    admin = users[5].id;
  await client.query(
    "UPDATE auth_users SET roles=roles||ARRAY['admin'],admin_profile='super' WHERE id=$1",
    [admin],
  );
  const change = (v) => act.business(owner.id, { club: id, ...v });
  await client.query(
    "UPDATE auth_users SET roles=roles||ARRAY['coach'] WHERE id=$1",
    [coach],
  );
  await change({ action: 'coach', phone: '09000000003' });
  await assert.rejects(read.business(coach, id), { status: 403 });
  await assert.rejects(
    act.business(coach, { action: 'coach', phone: '09000000003', club: id }),
    { status: 403 },
  );
  await change({ action: 'offer', code: 'SUMMER', percent: 25, days: 5 });
  await change({
    action: 'pass',
    phone: '09000000002',
    label: 'Ten',
    days: 30,
    count: 10,
  });

  const growth = new EngagementService(db);
  const save = (body) =>
    growth.save('business', owner.id, { club: id, ...body });
  const lead = {
    action: 'contact',
    stage: 'lead',
    name: 'New lead',
    phone: '09121112222',
    due: null,
    note: 'walk in',
  };
  const record = await save(lead);
  await assert.rejects(save(lead));
  await assert.rejects(growth.read('business', user, 'crm', id));
  await save({
    action: 'contact',
    contact: record.id,
    stage: 'trial',
    note: 'trial visit',
    due: '2030-02-03',
  });
  await save({
    action: 'contact',
    member: user,
    stage: 'member',
    note: 'renewal',
    due: null,
  });
  const records = await growth.read('admin', admin, 'crm', id);
  assert.equal(records.items.find((x) => x.id === record.id).history.length, 2);
  const ad = await save({
    action: 'ad',
    title: 'Training',
    copy: 'Session',
    starts: new Date(Date.now() - 3000).toISOString(),
    ends: new Date(Date.now() + 360000).toISOString(),
  });
  const approve = { action: 'status', id: ad.id, state: 'approved' };
  assert.equal((await growth.featured()).id, null);
  await assert.rejects(save(approve));
  await growth.save('admin', admin, { ...approve, club: id });
  assert.equal((await growth.featured()).id, ad.id);
  for (const clicked of [false, true, false])
    await growth.track(user, { ad: ad.id, clicked });
  const report = (await growth.read('business', owner.id, 'ads', id)).items[0];
  assert.equal(report.views, 1);
  assert.equal(report.clicks, 1);
  await save({ ...approve, state: 'paused' });
  assert.equal((await growth.featured()).id, null);
  const pass = (await read.account(user)).passes[0];
  const next = await slots.create(owner, id, {
    price: 4000,
    capacity: 3,
    starts: new Date(Date.now() + 10800000).toISOString(),
    ends: new Date(Date.now() + 14400000).toISOString(),
  });
  await change({ action: 'assign', id: next.id, coach });
  assert.equal((await read.coach(coach)).slots.length, 1);
  await change({ action: 'price', start: 0, end: 24, price: 5000 });
  const discovery = new DiscoveryService(db, null);
  assert.equal(
    (await discovery.list({ lat: 35.7, lng: 51.4, radius: 5, maxPrice: 5000 }))
      .total,
    1,
  );
  assert.equal(
    (await discovery.list({ lat: 32, lng: 51, radius: 5 })).total,
    0,
  );
  await client.query(
    "UPDATE club_memberships SET expires=now()+interval '1 hour' WHERE id=$1",
    [pass.id],
  );
  await assert.rejects(
    slots.reserve(user, id, next.id, { membership: pass.id }),
    { status: 409 },
  );
  await client.query(
    "UPDATE club_memberships SET expires=now()+interval '30 days' WHERE id=$1",
    [pass.id],
  );
  const use = await slots.reserve(user, id, next.id, { membership: pass.id });
  assert.equal((await read.account(user)).passes[0].remaining, 9);
  assert.equal((await read.coach(coach)).members[0].id, user);
  await act.coach(coach, {
    action: 'plan',
    club: id,
    member: user,
    body: 'Session A',
  });
  assert.equal((await read.account(user)).plans[0].body, 'Session A');
  await slots.release(user, use.id);
  assert.equal((await read.account(user)).passes[0].remaining, 10);
  await assert.rejects(
    act.coach(coach, {
      action: 'plan',
      club: id,
      member: user,
      body: 'Session B',
    }),
    { status: 409 },
  );
  await act.account(user, {
    action: 'review',
    club: id,
    body: 'Great',
    stars: 5,
  });
assert.equal((await read.publicFeed(id)).reviews.length,0);
const pending=(await read.admin(admin)).reviews.find(x=>x.club===id&&x.author===user)
assert.equal(pending.status,"pending")
await act.admin(admin,{action:"reviewStatus",id:pending.id,status:"rejected"})
assert.equal((await read.publicFeed(id)).reviews.length,0);
await act.admin(admin,{action:"reviewStatus",id:pending.id,status:"approved"})
  const review = (await read.publicFeed(id)).reviews[0];
  await change({ action: 'reply', id: review.id, body: 'Thanks' });
  await act.admin(admin, { action: 'moderate', id: review.id, hidden: true });
  assert.equal((await read.publicFeed(id)).reviews.length, 0);
  await act.account(user, { action: 'ticket', kind: 'payment', body: 'Help' });
  await act.admin(admin, {
    action: 'answer',
    id: (await read.admin(admin)).cases[0].id,
    body: 'Answered',
  });
  assert.equal((await read.account(user)).cases[0].reply, 'Answered');
  await act.admin(admin, { action: 'publish', title: 'Demo', body: 'Hello' });
  assert.equal((await read.publicFeed()).banners.length, 1);
  const [post] = (await read.publicFeed()).banners;
  await act.admin(admin, {
    action: 'publish',
    id: post.id,
    title: 'Demo',
    body: 'Edited',
  });
  assert.equal((await read.article(post.id)).body, 'Edited');
  await act.admin(admin, { action: 'archive', id: post.id });
  await assert.rejects(read.article(post.id), { status: 404 });
  await act.admin(admin, {
    action: 'terms',
    club: id,
    commission: 1000,
    cutoff: 30,
    body: 'Test',
  });
  await act.admin(admin, {
    action: 'credit',
    phone: '09000000002',
    amount: 5000,
    receipt: 'test-credit',
  });
  const b = await slots.reserve(user, id, next.id, { code: 'SUMMER' });
  await act.account(user, { action: 'wallet', id: b.id });
  await assert.rejects(act.account(user, { action: 'wallet', id: b.id }), {
    status: 409,
  });
  assert.equal(
    (await read.account(user)).wallet.reduce((n, w) => n + w.amount, 0),
    1250,
  );
  assert.equal(
    (await payments.ledger(owner.id, false)).find((x) => x.status === 'paid')
      .fee,
    '3750',
  );
  await slots.release(user, b.id);
  assert.equal(
    (await read.account(user)).wallet.reduce((n, w) => n + w.amount, 0),
    5000,
  );
  const original = global.fetch;
  try {
    process.env.PAYMENT_PROVIDER = 'zarinpal';
    process.env.ZARINPAL_MODE = 'sandbox';
    process.env.ZARINPAL_MERCHANT_ID = randomUUID();
    const authority = 'A' + '0'.repeat(35);
    let key,
      verified = 0;
    global.fetch = async (url, opts) => {
      assert.ok(url.startsWith('https://sandbox.zarinpal.com/pg/v4/payment/'));
      const payload = JSON.parse(opts.body);
      assert.equal(payload.amount, 50000);
      if (url.endsWith('request.json')) {
        key = new URL(payload.callback_url).searchParams.get('key');
        return Response.json({ data: { code: 100, authority } });
      }
      assert.equal(payload.authority, authority);
      verified++;
      return Response.json({ data: { code: 100, ref_id: 12345678 } });
    };
    const booking = await slots.reserve(user, id, next.id);
    const result = await payments.checkout(user, booking.id);
    assert.equal(result.method, 'GET');
    await assert.rejects(payments.zarinpal(key, 'wrong', 'OK'), {
      status: 404,
    });
    for (let i = 0; i < 2; i++)
      assert.equal(
        (await payments.zarinpal(key, authority, 'OK')).status,
        'paid',
      );
    assert.equal(verified, 1);
    await client.query(
      "UPDATE club_slots SET starts=now()+interval '40 minutes' WHERE id=$1",
      [next.id],
    );
    const maintenance = new MaintenanceService(db);
    await maintenance.remind();
    await maintenance.remind();
    assert.equal(
      (
        await client.query(
          "SELECT count(*)::int AS n FROM club_alerts WHERE user_id=$1 AND message LIKE 'یادآوری%'",
          [user],
        )
      ).rows[0].n,
      1,
    );
    await client.query(
      "UPDATE club_slots SET starts=now()+interval '10 minutes' WHERE id=$1",
      [next.id],
    );
    await assert.rejects(slots.release(user, booking.id), { status: 404 });
    await slots.cancel(owner, id, next.id);
    await client.query(
      "UPDATE saman_payments SET channel='zarinpal' WHERE booking=$1",
      [booking.id],
    );
    Object.assign(process.env, {
      ZARINPAL_MODE: 'production',
      ZARINPAL_ACCESS_TOKEN: 'simulation',
      ZARINPAL_TERMINAL_ID: '123',
    });
    let calls = 0;
    global.fetch = async (_, options) => {
      const { query, variables } = JSON.parse(options.body);
      if (query.includes('GetTransactions'))
        return Response.json({
          data: {
            transactions: [
              { id: 12, description: 'Gym4Me ' + booking.id, amount: 50000 },
            ],
          },
        });
      assert.equal(variables.session, '12');
      assert.equal(variables.amount, 50000);
      calls++;
      return Response.json({ data: { resource: { id: 345, amount: 50000 } } });
    };
    const refunds = new RefundsService(db);
    assert.equal((await refunds.request(admin, result.orderId)).id, '345');
    await assert.rejects(refunds.request(admin, result.orderId), {
      status: 409,
    });
    assert.equal(calls, 1);
    await client.query(
      "UPDATE auth_users SET roles=roles||ARRAY['admin'],admin_profile='support' WHERE id=$1",
      [coach],
    );
    await assert.rejects(
      act.admin(coach, {
        action: 'credit',
        phone: '09000000002',
        amount: 5000,
        receipt: 'forbidden',
      }),
      { status: 403 },
    );
    await act.admin(admin, { action: 'grant', id: coach, scopes: ['reviews'] });
    assert.deepEqual((await read.admin(coach)).allowed, ['reviews']);
  } finally {
    global.fetch = original;
    delete process.env.PAYMENT_PROVIDER;
  }
  console.log(
    'Community, discounts, coach, wallet and ZarinPal simulation passed',
  );
}
