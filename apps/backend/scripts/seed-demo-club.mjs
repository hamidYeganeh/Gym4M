import { randomBytes } from 'node:crypto';
import { hash } from 'argon2';
import pg from 'pg';
import fs from 'node:fs';
import { schedule } from '../dist/businesses/service/schedule.js';
const url = new URL(process.env.DATABASE_URL);
if (url.hostname !== '127.0.0.1' || process.env.NODE_ENV === 'production')
  throw Error('Local development only');
const db = new pg.Client({ connectionString: url.href });
const owner = '6856b5c3-0f11-4d27-9aad-76522b81a11e';
const club = '52b21bc7-db18-45a6-a128-50bbdcbbcaee';
const phone = '09000000000';
const secret = '.env.development.local';
await db.connect();
try {
  await db.query('BEGIN');
  if (
    !(
      await db.query(
        "SELECT 1 FROM auth_users WHERE id=$1 AND username='gym4me_demo'",
        [owner],
      )
    ).rowCount
  ) {
    const password = randomBytes(24).toString('base64url');
    await db.query(
      "INSERT INTO auth_users(id,phone_number,firstname,lastname,roles,username,password_hash) VALUES($1,$2,'مدیر','آزمایشی',ARRAY['business'],'gym4me_demo',$3)",
      [owner, '+98' + phone.slice(1), await hash(password)],
    );
    fs.writeFileSync(
      secret,
      'DEMO_BUSINESS_PHONE=' +
        phone +
        '\nDEMO_BUSINESS_PASSWORD=' +
        password +
        '\n',
      { flag: 'wx', mode: 0o600 },
    );
  }
  const sports = await db.query(
    "SELECT id FROM resources WHERE kind='sports/disciplines' AND active AND deleted_at IS NULL AND owner IS NULL ORDER BY name LIMIT 2",
  );
  if (!sports.rowCount) throw Error('Seed resources first');
  const profile = {
    name: 'باشگاه آزمایشی جیم‌فورمی',
    description: 'مجموعه نمایشی برای تست محلی تقویم، رزرو و پرداخت',
    type: 'مجموعه ورزشی',
    phone,
    province: 'تهران',
    city: 'تهران',
    district: '',
    neighborhood: '',
    address: 'نشانی آزمایشی تهران',
    lat: 35.7219,
    lng: 51.3347,
    sports: sports.rows.map((r) => r.id),
    services: [],
    equipment: [],
    facilities: [],
    branches: [],
    hours: Array.from({ length: 7 }, (_, i) => ({
      open: '08:00',
      close: '22:00',
      closed: i === 6,
    })),
    holidays: '',
    logo: null,
    cover: null,
    gallery: [],
    documents: [],
  };
  await db.query(
    "INSERT INTO clubs(id,owner,profile,status) VALUES($1,$2,$3,'active') ON CONFLICT(id) DO NOTHING",
    [club, owner, profile],
  );
  const current = (
    await db.query(
      "SELECT profile FROM clubs WHERE id=$1 AND owner=$2 AND status='active' FOR UPDATE",
      [club, owner],
    )
  ).rows[0];
  if (!current) throw Error('Demo club unavailable');
  const day = (n) =>
    new Date(Date.now() + 12600000 + n * 86400000).toISOString().slice(0, 10);
  const existing = await db.query(
    'SELECT starts,ends FROM club_slots WHERE club=$1',
    [club],
  );
  const { items } = schedule(
    {
      from: day(0),
      to: day(6),
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      duration: 90,
      gap: 15,
      price: 150000,
      peakPrice: 210000,
      peakStart: '17:00',
      peakEnd: '22:00',
      capacity: 12,
      exclude: [],
    },
    current.profile,
    existing.rows,
    Date.now(),
  );
  for (const s of items)
    await db.query(
      'INSERT INTO club_slots(club,starts,ends,price,capacity) VALUES($1,$2,$3,$4,$5)',
      [club, s.starts, s.ends, s.price, s.capacity],
    );
  await db.query('COMMIT');
  console.log('Demo club', club, 'new slots', items.length);
} finally {
  await db.end();
}
