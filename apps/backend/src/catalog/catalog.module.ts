import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminController } from './admin.controller.js';
import { CatalogService } from './service/catalog.service.js';
@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [CatalogService],
})
export class CatalogModule {}
