import { Controller, Post, Get, Body, Req, Header } from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { RolesService } from './service/roles.service.js';
import type { ApplicationDto } from './dto/role.dto.js';
@Controller('api/v1/account')
@RequireRole('user')
export class AccountController {
  constructor(private readonly roles: RolesService) {}
  @Post('roles') submit(
    @Body() body: ApplicationDto,
    @Req() req: SignedRequest,
  ) {
    return this.roles.submit(req.actor.id, body);
  }
  @Get('notifications') @Header('Cache-Control', 'no-store') inbox(
    @Req() req: SignedRequest,
  ) {
    return this.roles.inbox(req.actor.id);
  }
}
