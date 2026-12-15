import {
  Controller,
  Get,
  Post,
  Patch,
  Req,
  Body,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { AuthService } from '../auth/service/auth.service.js';
import { phoneFrom } from '../auth/dto/auth.dto.js';
import { AccountService } from './service/account.service.js';
import { parse, codes } from './dto/account.dto.js';
@Controller('api/v1/account')
@RequireRole('user')
export class AccountController {
  constructor(
    private service: AccountService,
    private auth: AuthService,
  ) {}
  @Get('profile') @Header('Cache-Control', 'no-store') summary(
    @Req() r: SignedRequest,
  ) {
    return this.service.summary(r.actor.id);
  }
  @Patch('profile') update(@Req() r: SignedRequest, @Body() b: unknown) {
    return this.service.update(r.actor.id, b);
  }
  @Post('logout-all') revoke(@Req() r: SignedRequest) {
    return this.service.revoke(r.actor.id);
  }
  @Post('requests') submit(@Req() r: SignedRequest, @Body() b: unknown) {
    return this.service.submit(r.actor.id, b);
  }
  @Post('phone') start(
    @Req() r: SignedRequest,
    @Body() b: { phoneNumber?: unknown },
  ) {
    return this.auth.startChange(
      r.actor.id,
      r.actor.phoneNumber,
      phoneFrom(b?.phoneNumber),
      r.ip ?? '',
    );
  }
  @Post('phone/confirm') confirm(@Req() r: SignedRequest, @Body() b: unknown) {
    const v = parse(codes, b);
    return this.auth.finishChange(r.actor.id, v.id, v.oldCode, v.newCode);
  }
}
