import { Controller, Get, Header, Req } from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { RolesService } from './service/roles.service.js';

@Controller('api/v1/business')
@RequireRole('business')
export class BusinessNotificationsController {
  constructor(private readonly roles: RolesService) {}
  @Get('notifications')
  @Header('Cache-Control', 'no-store')
  inbox(@Req() req: SignedRequest) {
    return this.roles.inbox(req.actor.id, true);
  }
}
