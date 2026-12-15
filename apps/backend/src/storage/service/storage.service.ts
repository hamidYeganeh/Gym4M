import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
@Injectable()
export class StorageService {
  private client?: S3Client;
  private Bucket = process.env.S3_PRIVATE_BUCKET || 'gym4me-private';
  constructor() {
    if (process.env.STORAGE_DRIVER === 's3') {
      const {
        S3_ACCESS_KEY_ID: accessKeyId,
        S3_SECRET_ACCESS_KEY: secretAccessKey,
      } = process.env;
      if (!accessKeyId || !secretAccessKey)
        throw Error('Missing S3 credentials');
      this.client = new S3Client({
        endpoint: process.env.S3_ENDPOINT || undefined,
        region: process.env.S3_REGION || 'us-east-1',
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
        credentials: { accessKeyId, secretAccessKey },
      });
    }
  }
  private remote() {
    if (!this.client) throw new ServiceUnavailableException();
    return this.client;
  }
  async store(bytes: Buffer) {
    if (!this.client) return { content: bytes, key: null };
    const Key = 'images/' + randomUUID() + '.webp';
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.Bucket,
        Key,
        Body: bytes,
        ContentType: 'image/webp',
      }),
    );
    return { content: null, key: Key };
  }
  async read(Key: string) {
    const r = await this.remote().send(
      new GetObjectCommand({ Bucket: this.Bucket, Key }),
    );
    if (!r.Body) throw new ServiceUnavailableException();
    return Buffer.from(await r.Body.transformToByteArray());
  }
  async remove(Key: string) {
    await this.remote().send(
      new DeleteObjectCommand({ Bucket: this.Bucket, Key }),
    );
  }
  sign(Key: string) {
    return getSignedUrl(
      this.remote(),
      new GetObjectCommand({
        Bucket: this.Bucket,
        Key,
        ResponseContentDisposition: 'attachment',
      }),
      { expiresIn: 900 },
    );
  }
}
