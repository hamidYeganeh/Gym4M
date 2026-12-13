import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

async function bootstrap() {
  if (existsSync('.env')) loadEnvFile();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.AUTH_TRUST_PROXY) {
    app.set('trust proxy', process.env.AUTH_TRUST_PROXY);
  }
  await app.listen(Number(process.env.PORT ?? 5038));
}
await bootstrap();
