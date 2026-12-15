import { SamanService } from '../dist/payments/service/saman.service.js';

const env = process.env;
const failures = [];
function requireSetting(key, valid = env[key]?.trim()) {
  if (!valid) failures.push(key);
}
for (const key of [
  'DATABASE_URL',
  'REDIS_URL',
  'KAVENEGAR_API_KEY',
  'KAVENEGAR_OTP_TEMPLATE',
  'KAVENEGAR_ADMIN_RESET_TEMPLATE',
  'KAVENEGAR_RESET_TEMPLATE',
  'KAVENEGAR_ROLE_TEMPLATE',
  'KAVENEGAR_PHONE_TEMPLATE',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
  'S3_PRIVATE_BUCKET',
  'S3_REGION',
])
  requireSetting(key);
for (const key of ['AUTH_JWT_SECRET', 'AUTH_OTP_SECRET'])
  requireSetting(key, (env[key]?.length ?? 0) >= 32);
requireSetting(
  'distinct signing secrets',
  env.AUTH_JWT_SECRET !== env.AUTH_OTP_SECRET,
);
requireSetting('NODE_ENV', env.NODE_ENV === 'production');
requireSetting('ENABLE_SWAGGER', env.ENABLE_SWAGGER !== 'true');
requireSetting(
  'AUTH_INSECURE_LOCAL_COOKIE',
  env.AUTH_INSECURE_LOCAL_COOKIE !== 'true',
);
requireSetting(
  'BUSINESS_SIGN_IN_URL',
  env.BUSINESS_SIGN_IN_URL === 'https://gym4me.ir/business/auth/sign-in',
);
requireSetting('STORAGE_DRIVER', env.STORAGE_DRIVER === 's3');
if (env.S3_ENDPOINT)
  requireSetting(
    'S3_ENDPOINT',
    URL.canParse(env.S3_ENDPOINT) &&
      new URL(env.S3_ENDPOINT).protocol === 'https:',
  );
const sandbox = process.argv.includes('--sandbox');
if (env.PAYMENT_PROVIDER === 'zarinpal') {
  requireSetting(
    'ZARINPAL_MODE',
    env.ZARINPAL_MODE === (sandbox ? 'sandbox' : 'production'),
  );
  requireSetting(
    'ZARINPAL_MERCHANT_ID',
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      env.ZARINPAL_MERCHANT_ID ?? '',
    ),
  );
} else
  try {
    const config = new SamanService().configuration();
    requireSetting(
      'BANKTEST_CALLBACK_URL',
      config.callback.href ===
        'https://app.gym4me.ir/api/v1/payments/saman/callback',
    );
  } catch {
    failures.push('BANKTEST configuration');
  }
if (!sandbox && env.PAYMENT_PROVIDER !== 'zarinpal')
  failures.push('Select ZarinPal production. Saman is sandbox only.');
if (failures.length) {
  console.error('Release blocked', failures);
  process.exitCode = 1;
} else console.log('Release settings present. Verify connectivity separately.');
