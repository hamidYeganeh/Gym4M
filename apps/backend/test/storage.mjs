import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import {
  S3Client,
  CreateBucketCommand,
  DeleteBucketCommand,
} from '@aws-sdk/client-s3';
import { StorageService } from '../dist/storage/service/storage.service.js';

const endpoint = 'http://127.0.0.1:15991';
const Bucket = 'qa-' + randomUUID();
const emulator = process.argv.includes('--emulator');
const credentials = emulator
  ? { accessKeyId: 'S3RVER', secretAccessKey: 'S3RVER' }
  : {
      accessKeyId: 'gym4metest',
      secretAccessKey: 'local-test-only-013',
    };
Object.assign(process.env, {
  STORAGE_DRIVER: 's3',
  S3_ENDPOINT: endpoint,
  S3_PRIVATE_BUCKET: Bucket,
  S3_REGION: 'us-east-1',
  S3_FORCE_PATH_STYLE: 'true',
  S3_ACCESS_KEY_ID: credentials.accessKeyId,
  S3_SECRET_ACCESS_KEY: credentials.secretAccessKey,
});
const client = new S3Client({
  endpoint,
  region: 'us-east-1',
  credentials,
  forcePathStyle: true,
});
const store = new StorageService();
const bytes = await sharp({
  create: { width: 16, height: 16, channels: 3, background: '#20fa6f' },
})
  .webp()
  .toBuffer();
await client.send(new CreateBucketCommand({ Bucket }));
try {
  const { key } = await store.store(bytes);
  try {
    assert.deepEqual(await store.read(key), bytes);
    const url = new URL(await store.sign(key));
    assert.equal(url.origin, endpoint);
    assert.ok(url.searchParams.has('X-Amz-Signature'));
    if (!emulator)
      assert.equal((await fetch(url.origin + url.pathname)).status, 403);
    const signed = await fetch(url);
    assert.equal(signed.status, 200);
    assert.deepEqual(Buffer.from(await signed.arrayBuffer()), bytes);
  } finally {
    await store.remove(key);
  }
  await assert.rejects(
    store.read(key),
    (e) => e.$metadata?.httpStatusCode === 404,
  );
  console.log('Object round trip, signed download and deletion passed');
} finally {
  await client.send(new DeleteBucketCommand({ Bucket }));
  client.destroy();
}
