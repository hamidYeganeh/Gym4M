import { EngagementService } from './service/engagement.service.js';
import {
  Module,
  Controller,
  Get,
  Header,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CommunityQueries } from './service/queries.service.js';
import { CommunityActions } from './service/actions.service.js';
import { AccountCommunity } from './account.controller.js';
import { AdminCommunity } from './admin.controller.js';
import { BusinessCommunity } from './business.controller.js';
import { CoachCommunity } from './coach.controller.js';
@Controller('api/v1/discovery/community')
class PublicCommunity {
  @Get('featured') @Header('Cache-Control', 'no-store') featured() {
    return this.engagement.featured();
  }
  constructor(
    private engagement: EngagementService,
    private queries: CommunityQueries,
  ) {}
  @Get('pages/:id') article(@Param('id', ParseUUIDPipe) id: string) {
    return this.queries.article(id);
  }
  @Get() feed(
    @Query('club', new ParseUUIDPipe({ optional: true })) club?: string,
  ) {
    return this.queries.publicFeed(club);
  }
}
@Module({
  imports: [AuthModule],
  controllers: [
    PublicCommunity,
    AccountCommunity,
    AdminCommunity,
    BusinessCommunity,
    CoachCommunity,
  ],
  providers: [EngagementService, CommunityQueries, CommunityActions],
})
export class CommunityModule {}
