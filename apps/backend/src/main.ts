import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.AUTH_TRUST_PROXY) {
    app.set('trust proxy', process.env.AUTH_TRUST_PROXY);
  }
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
