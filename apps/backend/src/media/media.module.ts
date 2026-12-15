import { StorageService } from '../storage/service/storage.service.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminController } from './admin.controller.js';
import { BusinessController } from './business.controller.js';
import { MediaService } from './service/media.service.js';
@Module({
  imports: [AuthModule],
  controllers: [AdminController, BusinessController],
  exports: [MediaService],
  providers: [MediaService, StorageService],
})
export class MediaModule {}
