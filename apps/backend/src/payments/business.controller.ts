import { Controller, Post, Param, Get, Req, Header } from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { PaymentsService } from './service/payments.service.js';
@Controller('api/v1/business/payments')
@RequireRole('business')
export class BusinessPayments {
  constructor(private service: PaymentsService) {}
  @Post(':id/request') request(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.requestPayout(r.actor.id, id);
  }
  @Get() @Header('Cache-Control', 'no-store') list(@Req() r: SignedRequest) {
    return this.service.ledger(r.actor.id, false);
  }
}
