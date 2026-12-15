import { EngagementService } from './service/engagement.service.js';
import {
  Controller,
  Get,
  Post,
  Req,
  Body,
  Header,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { CommunityQueries } from './service/queries.service.js';
import { CommunityActions } from './service/actions.service.js';
@Controller('api/v1/business/community')
@RequireRole('business')
export class BusinessCommunity {
  @Get('engagement/:kind') @Header('Cache-Control', 'no-store') engagementView(
    @Req() r: SignedRequest,
    @Param('kind') kind: string,
    @Query('club', new ParseUUIDPipe({ optional: true })) club?: string,
  ) {
    return this.engagement.read('business', r.actor.id, kind, club);
  }
  @Post('engagement') engagementSave(
    @Req() r: SignedRequest,
    @Body() body: unknown,
  ) {
    return this.engagement.save('business', r.actor.id, body);
  }
  constructor(
    private engagement: EngagementService,
    private queries: CommunityQueries,
    private actions: CommunityActions,
  ) {}
  @Get() @Header('Cache-Control', 'no-store') read(
    @Req() r: SignedRequest,
    @Query('club', new ParseUUIDPipe({ optional: true })) club?: string,
  ) {
    return this.queries.business(r.actor.id, club);
  }
  @Post() change(@Req() r: SignedRequest, @Body() body: unknown) {
    return this.actions.business(r.actor.id, body);
  }
}
