import { RefundsService } from './service/refunds.service.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PaymentsController } from './payments.controller.js';
import { AdminPayments } from './admin.controller.js';
import { BusinessPayments } from './business.controller.js';
import { PaymentsService } from './service/payments.service.js';
import { SamanService } from './service/saman.service.js';
@Module({
  imports: [AuthModule],
  controllers: [PaymentsController, AdminPayments, BusinessPayments],
  providers: [RefundsService, PaymentsService, SamanService],
})
export class PaymentsModule {}
