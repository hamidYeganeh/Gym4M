import { DocumentsService } from './service/documents.service.js';
import {
  BusinessApplicationsController,
  AdminBusinessApplicationsController,
} from './business-applications.controller.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { MediaModule } from '../media/media.module.js';
import { AdminController } from './admin.controller.js';
import { BusinessController } from './business.controller.js';
import { DiscoveryController } from './discovery.controller.js';
import { ClubsService } from './service/clubs.service.js';
import { SlotsService } from './service/slots.service.js';
import { DiscoveryService } from './service/discovery.service.js';
@Module({
  imports: [AuthModule, MediaModule],
  controllers: [
    BusinessApplicationsController,
    AdminBusinessApplicationsController,
    AdminController,
    BusinessController,
    DiscoveryController,
  ],
  providers: [DocumentsService, ClubsService, SlotsService, DiscoveryService],
})
export class BusinessesModule {}
