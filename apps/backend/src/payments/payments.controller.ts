import {
  Controller,
  Get,
  Redirect,
  Post,
  Req,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
  Header,
  HttpCode,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { PaymentsService } from './service/payments.service.js';
@Controller('api/v1/payments')
export class PaymentsController {
  constructor(private service: PaymentsService) {}
  @Post('bookings/:id')
  @RequireRole('user')
  @Header('Cache-Control', 'no-store')
  checkout(@Req() r: SignedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.checkout(r.actor.id, id);
  }
  @Get('zarinpal/callback')
  @Redirect('/discovery?bookings=1', 303)
  @Header('Cache-Control', 'no-store')
  async verified(
    @Query('key', ParseUUIDPipe) key: string,
    @Query('Authority') authority: string,
    @Query('Status') status: string,
  ) {
    await this.service.zarinpal(key, authority, status);
  }
  @Post('saman/callback')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  callback(@Query('key', ParseUUIDPipe) key: string, @Body() body: unknown) {
    return this.service.callback(key, body);
  }
}
