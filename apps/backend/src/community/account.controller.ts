import { EngagementService } from './service/engagement.service.js';
import { Controller, Get, Post, Req, Body, Header } from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { CommunityQueries } from './service/queries.service.js';
import { CommunityActions } from './service/actions.service.js';
@Controller('api/v1/account/community')
@RequireRole('user')
export class AccountCommunity {
  @Post('reach') reach(@Req() r: SignedRequest, @Body() body: unknown) {
    return this.engagement.track(r.actor.id, body);
  }
  constructor(
    private engagement: EngagementService,
    private queries: CommunityQueries,
    private actions: CommunityActions,
  ) {}
  @Get() @Header('Cache-Control', 'no-store') read(@Req() r: SignedRequest) {
    return this.queries.account(r.actor.id);
  }
  @Post() change(@Req() r: SignedRequest, @Body() body: unknown) {
    return this.actions.account(r.actor.id, body);
  }
}
