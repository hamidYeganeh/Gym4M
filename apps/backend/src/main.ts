import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { DatabaseService } from "./database/service/database.service.js";
import { monitorRequest, auditWrites } from './operations/request-monitor.js';

async function bootstrap() {
  if (existsSync('.env')) loadEnvFile();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(monitorRequest);
  app.use(auditWrites(app.get(DatabaseService)));
  if (process.env.AUTH_TRUST_PROXY) {
    app.set('trust proxy', process.env.AUTH_TRUST_PROXY);
  }
  if (process.env.ENABLE_SWAGGER === 'true') {
    const spec = new DocumentBuilder()
      .setTitle('Gym4Me')
      .setVersion('1')
      .addBearerAuth()
      .build();
    SwaggerModule.setup(
      'docs',
      app,
      SwaggerModule.createDocument(app, spec, {
        operationIdFactory: (controller, method, _version) =>
          controller + '_' + method,
      }),
    );
  }
  await app.listen(
    Number(process.env.PORT ?? 5038),
    process.env.HOST ?? '127.0.0.1',
  );
}
await bootstrap();
