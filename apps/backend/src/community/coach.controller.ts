import {
  Controller,
  Get,
  Post,
  Req,
  Body,
  Header,
  UseGuards,
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { CommunityQueries } from './service/queries.service.js';
import { CommunityActions } from './service/actions.service.js';
@Injectable()
class CoachGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    return ctx
      .switchToHttp()
      .getRequest<SignedRequest>()
      .actor.roles.includes('coach');
  }
}
@Controller('api/v1/coach/community')
@RequireRole('user')
export class CoachCommunity {
  constructor(
    private queries: CommunityQueries,
    private actions: CommunityActions,
  ) {}
  @Get() @UseGuards(CoachGuard) @Header('Cache-Control', 'no-store') read(
    @Req() r: SignedRequest,
  ) {
    return this.queries.coach(r.actor.id);
  }
  @Post() @UseGuards(CoachGuard) change(
    @Req() r: SignedRequest,
    @Body() body: unknown,
  ) {
    return this.actions.coach(r.actor.id, body);
  }
}
