import { CommunityModule } from './community/community.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { BusinessesModule } from './businesses/businesses.module.js';
import { MaintenanceService } from './database/service/maintenance.service.js';
import { OperationsController } from './operations/admin.controller.js';
import { OperationsService } from './operations/service/operations.service.js';
import { ResourcesModule } from './resources/resources.module.js';
import { MediaModule } from './media/media.module.js';
import { AccountModule } from './account/account.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    CommunityModule,
    PaymentsModule,
    BusinessesModule,
    ResourcesModule,
    MediaModule,
    AccountModule,
    CatalogModule,
    AuthModule,
    RolesModule,
    UsersModule,
  ],
  controllers: [AppController, OperationsController],
  providers: [MaintenanceService, AppService, OperationsService],
})
export class AppModule {}
