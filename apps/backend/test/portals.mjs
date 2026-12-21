import { Test } from '@nestjs/testing';
import { AppModule } from '../dist/app.module.js';
import ExcelJS from 'exceljs';
import { createRequire } from 'node:module';
import { server, stopServers } from '../../../deploy/local-web.mjs';
const { chromium } = createRequire(import.meta.url)('playwright-core');
let browser;
process.env.NODE_ENV = 'test';
process.env.AUTH_JWT_SECRET = randomUUID();
process.env.AUTH_OTP_SECRET = randomUUID();
delete process.env.PUSH_WEBHOOK_URL;
delete process.env.REDIS_URL;
process.env.AUTH_INSECURE_LOCAL_COOKIE = 'true';
process.env.KAVENEGAR_API_KEY = 'fake';
const originalFetch = global.fetch;
let code;
global.fetch = async (url, opts) => {
  if (String(url).includes('lookup')) {
    code = opts.body.get('token');
    return Response.json({ return: { status: 200 } });
  }
  return originalFetch(url, opts);
};
import { hash } from 'argon2';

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
  const password = randomUUID();
  await db.query(
    "INSERT INTO auth_users(phone_number,firstname,lastname,roles,password_hash) VALUES('+989121111111','Test','Test',ARRAY['admin','business'],$1)",
    [await hash(password)],
  );
  const mod = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = mod.createNestApplication();
  await db.query("UPDATE auth_users SET admin_profile='super'");
  await db.query(`INSERT INTO clubs(owner,profile,status) SELECT id,'{"name":"باشگاه آبان","sports":[],"gallery":[],"city":"تهران","province":"تهران","phone":"09121111111"}','active' FROM auth_users;
    INSERT INTO auth_users(phone_number,firstname,lastname,roles) VALUES('+989123333333','مهسا','احمدی',ARRAY['user','coach']);
    INSERT INTO club_slots(club,starts,ends,capacity,price) SELECT id,now()+interval '10 minutes',now()+interval '1 hour',3,2000 FROM clubs;
    INSERT INTO club_bookings(slot,user_id) SELECT s.id,u.id FROM club_slots s CROSS JOIN auth_users u WHERE 'user'=ANY(u.roles);
    INSERT INTO saman_payments(booking,amount,fee,state) SELECT id,20000,1000,'paid' FROM club_bookings;
    INSERT INTO club_coaches(club,coach) SELECT c.id,u.id FROM clubs c CROSS JOIN auth_users u WHERE 'coach'=ANY(u.roles);
    INSERT INTO auth_users(phone_number,firstname,lastname,roles) VALUES('+989120000119','سارا','امینی',ARRAY['user']);
    INSERT INTO club_slots(club,coach,starts,ends,capacity,price) SELECT club,coach,now()+interval '5 hours',now()+interval '6 hours',8,0 FROM club_coaches;
    INSERT INTO club_bookings(slot,user_id) SELECT s.id,u.id FROM club_slots s CROSS JOIN auth_users u WHERE s.coach IS NOT NULL AND u.phone_number='+989120000119'`);
  await app.listen(
    Number(
      new URL(process.env.AUTH_BACKEND_ORIGIN || 'http://127.0.0.1:5038').port,
    ),
    '127.0.0.1',
  );
  const origin = await server('frontend', 15030);
  const athlete = await server('application', 15031);
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(16000);
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 100)));
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/api/v1/'))
      errors.push([r.status(), new URL(r.url()).pathname]);
  });
  await page.setViewportSize({ width: 390, height: 860 });
  for (const role of ['admin', 'business']) {
    for (const flow of ['otp', 'forgot-password']) {
      await context.clearCookies();
      await db.query('DELETE FROM auth_rate_events');
      await page.goto(origin + '/' + role + '/auth/' + flow, {
        waitUntil: 'networkidle',
      });
      await page.locator('input[name=phone]').fill('09121111111');
      await page.locator('button[type=submit]').click();
      const field = page.locator('input[name=code]:visible');
      await field.waitFor();
      assert.equal(
        await page.locator('input[name=password]:visible').count(),
        0,
      );
      if (role === 'admin' && flow === 'otp')
        await page.screenshot({ path: '../../.turbo/panel-otp.png' });
      await field.fill(code);
      await page.locator('button[type=submit]:visible').click();
      if (flow === 'forgot-password') {
        await page.waitForURL('**/auth/set-password');
        assert.equal(await page.locator('input[name=code]:visible').count(), 0);
        await page.locator('input[name=password]').fill(password);
        await page.locator('input[name=confirm]').fill(password);
        await page.locator('button[type=submit]:visible').click();
      }
      await page.waitForURL((url) => !url.pathname.includes('/auth/'));
      await page.waitForLoadState('networkidle');
      console.log(role, flow, 'passed');
    }
  }
  await context.clearCookies();
  for (const role of ['admin', 'business']) {
    const login = await context.request.post(
      origin + '/api/v1/' + role + '/auth/login',
      {
        headers: { 'X-Gym4Me-Auth': '1' },
        data: { phoneNumber: '09121111111', password },
      },
    );
    assert.equal(login.status(), 200);
  }
  const otp = await context.request.post(athlete + '/api/v1/account/auth/otp', {
    headers: { 'X-Gym4Me-Auth': '1' },
    data: { phoneNumber: '09123333333' },
  });
  assert.equal(otp.status(), 202);
  const confirm = await context.request.post(
    athlete + '/api/v1/account/auth/otp/confirm',
    {
      headers: { 'X-Gym4Me-Auth': '1' },
      data: { challengeId: (await otp.json()).challengeId, code },
    },
  );
  assert.equal(confirm.status(), 200);
  await db.query(
    "INSERT INTO club_alerts(user_id,message,business) SELECT id,'business inbox',true FROM auth_users WHERE 'business'=ANY(roles)",
  );
  const inbox = await context.request.get(
    origin + '/api/v1/business/notifications',
  );
  assert.equal(inbox.status(), 200);
  assert.equal((await inbox.json())[0].message, 'business inbox');
  const free = (
    await db.query(
      "INSERT INTO club_slots(club,starts,ends,capacity,price) SELECT id,now()+interval '2 hours',now()+interval '3 hours',2,0 FROM clubs RETURNING id,club",
    )
  ).rows[0];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(athlete + '/discovery', { waitUntil: 'networkidle' });
    await page.screenshot({ path: '../../.turbo/home-' + width + '.png' });
    await page.getByText('رزروهای من', { exact: true }).first().click();
    await page.getByText('نمایش بلیت ورود').click();
    assert.ok(await page.locator('details svg').isVisible());
    assert.equal(
      await page.locator('details p').textContent(),
      (
        await db.query(
          "SELECT ticket FROM club_bookings WHERE NOT cancelled AND user_id IN (SELECT id FROM auth_users WHERE 'coach'=ANY(roles))",
        )
      ).rows[0].ticket,
    );
    await page.goto(
      athlete + '/discovery/clubs/' + free.club + '?slot=' + free.id,
      { waitUntil: 'networkidle' },
    );
    await page.getByRole('button', { name: 'تأیید رزرو' }).click();
    await page.getByText('نمایش بلیت ورود').nth(1).waitFor();
    const cancellation = page.waitForResponse((r) =>
      r.url().endsWith('/cancel'),
    );
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'لغو رزرو' }).first().click();
    await page.getByText('لغو یا منقضی شده').first().waitFor();
    assert.ok((await cancellation).ok());
    assert.equal(
      (
        await db.query(
          'SELECT count(*)::int AS n FROM club_bookings WHERE slot=$1 AND NOT cancelled',
          [free.id],
        )
      ).rows[0].n,
      0,
    );
    await page.emulateMedia({
      reducedMotion: width === 1440 ? 'reduce' : 'no-preference',
    });
    await page.goto(athlete + '/discovery/coach/today', {
      waitUntil: 'networkidle',
    });
    await page.getByText('تقویم کلاس‌ها').waitFor();
    await page.evaluate(() => {
      window.motionFrames = [];
      let frame = 0;
      function sample() {
        const route = document.querySelector('.route');
        if (route) window.motionFrames.push(getComputedStyle(route).transform);
        if (++frame < 90) requestAnimationFrame(sample);
      }
      sample();
    });
    await page.getByText('شاگردان', { exact: true }).click();
    await page.getByRole('heading', { name: 'شاگردان کلاس‌ها' }).waitFor();
    await page.getByRole('link', { name: 'تمرین‌ها' }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'برنامه تمرینی' }).waitFor();
    await page.waitForFunction(
      () => document.querySelector('.route')?.style.transform === '',
    );
    const frames = await page.evaluate(() => window.motionFrames);
    if (width === 1440)
      assert.ok(
        frames.every((x) => x === 'none' || x === 'matrix(1, 0, 0, 1, 0, 0)'),
      );
    const program = 'تمرین امروز • ' + width;
    await page.locator('textarea[name=plan]:visible').fill(program);
    await page.getByRole('button', { name: 'ثبت برنامه برای شاگرد' }).click();
    await page
      .getByText(program, { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor();
    if (width === 390)
      await page.screenshot({ path: '../../.turbo/coach.png' });
    for (const path of [
      'business/crm',
      'admin/crm',
      'business/ads',
      'admin/ads',
      'admin/operations',
      'admin/community',
      'business/community',
      'admin/users',
      'admin/account-requests',
      'admin/businesses',
      'admin/businesses/slots',
      'admin/businesses/bookings',
      'admin/media',
      'admin/resources',
      'admin/payments',
      'business',
      'business/clubs',
      'business/clubs/slots',
      'business/clubs/bookings',
      'business/media',
      'business/resources',
      'business/payments',
    ]) {
      const response = await page.goto(origin + '/' + path, {
        waitUntil: 'networkidle',
      });
      assert.ok(response.ok(), path);
      assert.ok(!page.url().includes('/auth/'), path);

      if (path === 'admin/businesses/bookings') {
        await page.getByRole('button',{name:'فیلترها'}).click();
        await page.getByLabel('جستجوی ورزشکار').fill('مهسا');
        await page.getByRole('button',{name:'نمایش نتایج'}).click();
        assert.equal(new URL(page.url()).searchParams.get('athlete'),'مهسا');
        await page.reload({waitUntil:'networkidle'});
        await page.getByRole('button',{name:'خروجی اکسل'}).click();
        assert.equal(await page.getByLabel('جستجوی ورزشکار').inputValue(),'مهسا');
        await page.keyboard.press('Escape');
      }
      if (path === 'business/crm') {
        await page.getByRole('button', { name: 'مخاطب جدید' }).click();
        await page.locator('input[name=name]').fill('مخاطب نمونه ' + width);
        await page
          .locator('input[name=phone]')
          .fill('0912000' + String(width).padStart(4, '0'));
        await page.locator('textarea[name=note]').fill('پیگیری عضویت');
        await page.getByRole('button', { name: 'ذخیره پیگیری' }).click();
        await page
          .getByText('مخاطب نمونه ' + width)
          .filter({ visible: true })
          .waitFor();
      }
      if (path === 'business/ads') {
        await page.getByRole('button', { name: 'آگهی جدید' }).click();
        await page.locator('input[name=title]').fill('جلسه آزمایشی ' + width);
        await page.locator('textarea[name=copy]').fill('رزرو تمرین گروهی');
        await page.locator('input[name=starts]').fill('2025-01-01T00:00');
        await page.locator('input[name=ends]').fill('2035-01-01T00:00');
        await page.getByRole('button', { name: 'ارسال برای بررسی' }).click();
        await page.getByText('تغییرات ذخیره شد.').waitFor();
      }
      if (path === 'admin/ads') {
        await page.getByRole('button', { name: 'جزئیات' }).first().click();
        await page.getByRole('button', { name: 'تأیید انتشار' }).click();
        await page.getByText('تغییرات ذخیره شد.').waitFor();
      }
      if (path === 'admin/ads') {
        await page.screenshot({ path: '../../.turbo/ads-' + width + '.png' });
        const preview = await context.newPage();
        await preview.goto(athlete + '/discovery', {
          waitUntil: 'networkidle',
        });
        const promo = preview.getByRole('link', { name: /تبلیغ ·/ });
        await promo.scrollIntoViewIfNeeded({ timeout: 7000 });
        const tracked = preview.waitForResponse(
          (r) =>
            r.url().endsWith('/community/reach') &&
            r.request().postDataJSON().clicked === true,
          { timeout: 7000 },
        );
        await promo.click();
        assert.ok((await tracked).ok());
        await preview.close();
      }
      if (path === 'admin/crm')
        await page.screenshot({ path: '../../.turbo/crm-' + width + '.png' });
      if(path==='admin/businesses/slots'){
        await page.getByRole('link',{name:/تقویم سانس‌های/}).click();
        await page.waitForURL('**/admin/businesses/*/clubs/*/slots');
      }
      if (path.endsWith('/slots'))
        await page.getByLabel('گزارش ظرفیت').waitFor();
      if (path === 'business/community') {
        await page.goto(origin+'/business/community/discount');
        await page.getByLabel('کد انگلیسی').fill('TEST' + width);
        await page.getByLabel('درصد تخفیف').fill('10');
        await page.getByLabel('اعتبار (روز)').fill('5');
        await page.getByRole('button', { name: 'ساخت تخفیف' }).click();
        await page
          .getByText('TEST' + width, { exact: false })
          .first()
          .waitFor();
      }
      if (path === 'admin/community') {
        await page.goto(origin+'/admin/community/content');await page.locator('summary').filter({hasText:'انتشار اطلاعیه جدید'}).click();
        await page
          .getByLabel('عنوان', { exact: true })
          .first()
          .fill('Test banner ' + width);
        await page
          .getByLabel('متن', { exact: true })
          .first()
          .fill('Testing feedback');
        await page.getByRole('button', { name: 'انتشار اطلاعیه' }).click();
        await page.getByText('Test banner ' + width, { exact: true }).waitFor();
      }
      if (path === 'admin/payments') {
        await page.getByText('مغایرت‌گیری با صورتحساب بانکی').click();
        await page.getByLabel('صورتحساب بانکی', { exact: true }).setInputFiles({
          name: 'statement.csv',
          mimeType: 'text/csv',
          buffer: Buffer.from('reference,amount_rial\n999,20000'),
        });
        await page.getByText('فاقد تراکنش در نتایج • 999').waitFor();
      }
      if (path.endsWith('/payments')) {
        const file = page.waitForEvent('download');
        await page.getByRole('button',{name:'خروجی اکسل'}).click();
        await page.getByRole('button',{name:'دانلود فایل اکسل'}).click();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(await (await file).path());
        assert.equal(workbook.worksheets[0].getCell('F2').value, 1900);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 1) errors.push([path, width, overflow]);
      console.log(width, path, overflow);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  stopServers();
  await app?.close();
  await db.query('DROP SCHEMA ' + schema + ' CASCADE');
  await db.end();
}
