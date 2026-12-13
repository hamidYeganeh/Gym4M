import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminController } from './admin.controller.js';
import { UsersService } from './service/users.service.js';
@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [UsersService],
})
export class UsersModule {}
