import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AccountController } from './account.controller.js';
import { AdminController } from './admin.controller.js';
import { AccountService } from './service/account.service.js';
@Module({
  imports: [AuthModule],
  controllers: [AccountController, AdminController],
  providers: [AccountService],
})
export class AccountModule {}
