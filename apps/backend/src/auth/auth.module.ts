import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AdminController } from './admin.controller.js';
import { AccountController } from './account.controller.js';
import { BusinessController } from './business.controller.js';
import { DatabaseService } from '../database/service/database.service.js';
import { RoleGuard } from './role.guard.js';
import { AuthService } from './service/auth.service.js';
import { AuthSms } from './service/sms.service.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AdminController, BusinessController, AccountController],
  providers: [AuthService, AuthSms, DatabaseService, RoleGuard],
  exports: [AuthService, DatabaseService, RoleGuard],
})
export class AuthModule {}
