// Read-only. Never log the URL, provider response, or credentials.
const key = process.env.KAVENEGAR_API_KEY;
if (!key || !/^[a-zA-Z0-9]+$/.test(key))
  throw Error('Missing or invalid KAVENEGAR_API_KEY');
const expected = ['OTP', 'ADMIN_RESET', 'RESET', 'PHONE', 'ROLE'];
const templates = new Map();
async function read(path) {
  const response = await fetch(
    'https://api.kavenegar.com/v1/' + key + '/' + path,
    { redirect: 'error', signal: AbortSignal.timeout(10000) },
  );
  const data = await response.json();
  if (!response.ok || data.return?.status !== 200) throw Error();
  return data;
}
try {
  const info = await read('account/info.json');
  const funded = Number(info.entries?.remaincredit) > 0;
  console.log('Positive credit:', funded);
  if (!funded) process.exitCode = 1;
  for (let page = 1; page <= 100; page++) {
    const result = await read('verify/templatelist.json?page=' + page);
    for (const t of result.entries) templates.set(t.name, t);
    if (
      page >=
      Number(result.metadata?.totalpages ?? result.metadata?.TotalPages ?? 1)
    )
      break;
  }
  for (const type of expected) {
    const item = templates.get(process.env['KAVENEGAR_' + type + '_TEMPLATE']);
    const tokens = new Set(item?.smsmessage?.match(/%token\d*/g) ?? []);
    const valid =
      item?.approvalstatus === 'Approved' &&
      tokens.has('%token') &&
      tokens.size === (type === 'ROLE' ? 2 : 1) &&
      (type !== 'ROLE' || tokens.has('%token2'));
    console.log(
      type,
      valid ? 'approved' : item ? 'check status or placeholders' : 'missing',
    );
    if (!valid) process.exitCode = 1;
  }
} catch {
  console.error('Unable to verify Kavenegar account or templates.');
  process.exitCode = 1;
}
