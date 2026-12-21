import { EngagementService } from './service/engagement.service.js';
import {
  Param,
  Query,
  ParseUUIDPipe,
  Controller,
  Get,
  Post,
  Req,
  Body,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { CommunityQueries } from './service/queries.service.js';
import { CommunityActions } from './service/actions.service.js';
@Controller('api/v1/admin/community')
@RequireRole('admin')
export class AdminCommunity {
  @Get('engagement/:kind') @Header('Cache-Control', 'no-store') engagementView(
    @Req() r: SignedRequest,
    @Param('kind') kind: string,
    @Query('club', new ParseUUIDPipe({ optional: true })) club?: string,
  ) {
    return this.engagement.read('admin', r.actor.id, kind, club);
  }
  @Post('engagement') engagementSave(
    @Req() r: SignedRequest,
    @Body() body: unknown,
  ) {
    return this.engagement.save('admin', r.actor.id, body);
  }
  @Get('leads') @Header('Cache-Control', 'no-store') leads(
    @Req() r: SignedRequest,
  ) {
    return this.engagement.leads(r.actor.id);
  }
  @Post('leads') saveLead(@Req() r: SignedRequest, @Body() body: unknown) {
    return this.engagement.leads(r.actor.id, body ?? null);
  }
  constructor(
    private engagement: EngagementService,
    private queries: CommunityQueries,
    private actions: CommunityActions,
  ) {}
  @Get() @Header('Cache-Control', 'no-store') read(@Req() r: SignedRequest) {
    return this.queries.admin(r.actor.id);
  }
  @Post() change(@Req() r: SignedRequest, @Body() body: unknown) {
    return this.actions.admin(r.actor.id, body);
  }
}
