import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AccountController } from './account.controller.js';
import { AdminController } from './admin.controller.js';
import { BusinessNotificationsController } from './business.controller.js';
import { RolesService } from './service/roles.service.js';
import { DeliveryService } from './service/delivery.service.js';
@Module({
  imports: [AuthModule],
  controllers: [
    AccountController,
    AdminController,
    BusinessNotificationsController,
  ],
  providers: [RolesService, DeliveryService],
})
export class RolesModule {}
