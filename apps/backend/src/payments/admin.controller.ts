import {
  Controller,
  Get,
  Req,
  Header,
  Post,
  Param,
  Body,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { RefundsService } from './service/refunds.service.js';
import { PaymentsService } from './service/payments.service.js';
@Controller('api/v1/admin/payments')
@RequireRole('admin')
export class AdminPayments {
  constructor(
    private service: PaymentsService,
    private refunds: RefundsService,
  ) {}
  @Post(':id/refund') request(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.refunds.request(r.actor.id, id);
  }
  @Get() @Header('Cache-Control', 'no-store') list(@Req() r: SignedRequest) {
    return this.service.ledger(r.actor.id, true);
  }
  @Post(':id/reconcile') reconcile(
    @Req() r: SignedRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    return this.service.reconcile(r.actor.id, id, body);
  }
}
