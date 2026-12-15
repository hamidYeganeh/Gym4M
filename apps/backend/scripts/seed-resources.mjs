import pg from 'pg';
import provinces from 'iran-cities-json/ostan.json' with { type: 'json' };
import cities from 'iran-cities-json/shahr.json' with { type: 'json' };
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query('BEGIN');
  const ids = new Map();
  async function insert(kind, name, parent = null) {
    const row = await client.query(
      'INSERT INTO resources(kind,name,parent) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id',
      [kind, name.trim(), parent],
    );
    return row.rows[0]?.id;
  }
  for (const p of provinces) {
    await insert('locations/province', p.name);
    const result = await client.query(
      "SELECT id FROM resources WHERE kind='locations/province' AND owner IS NULL AND name=$1 AND active AND deleted_at IS NULL",
      [p.name.trim()],
    );
    if (result.rowCount) ids.set(p.id, result.rows[0].id);
  }
  for (const c of cities)
    if (ids.has(c.ostan))
      await insert('locations/city', c.name, ids.get(c.ostan));
  for (const [kind, names] of Object.entries({
    'sports/disciplines': [
      'شنا',
      'فوتبال',
      'والیبال',
      'بسکتبال',
      'تنیس',
      'بدنسازی',
      'یوگا',
      'پیلاتس',
      'کشتی',
      'بوکس',
      'دوچرخه‌سواری',
      'بدمینتون',
    ],
    'equipment/items': [
      'دمبل',
      'هالتر',
      'تردمیل',
      'دوچرخه ثابت',
      'کتل‌بل',
      'طناب',
      'تشک',
      'نیمکت',
      'کش ورزشی',
    ],
    'equipment/units': ['عدد', 'جفت', 'دستگاه'],
    'booking/models': ['اختصاصی', 'نفرمحور'],
  })) {
    for (const name of names) await insert(kind, name);
  }
  console.table(
    (
      await client.query(
        'SELECT kind,count(*) FROM resources WHERE owner IS NULL GROUP BY kind',
      )
    ).rows,
  );
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  await client.end();
}
