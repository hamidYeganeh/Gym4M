import { SheetService } from './service/sheet.service.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminController } from './admin.controller.js';
import { BusinessController } from './business.controller.js';
import { ResourcesService } from './service/resources.service.js';
@Module({
  imports: [AuthModule],
  controllers: [AdminController, BusinessController],
  providers: [ResourcesService, SheetService],
})
export class ResourcesModule {}
