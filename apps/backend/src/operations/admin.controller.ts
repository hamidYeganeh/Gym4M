import {
  Controller,
  Get,
  Patch,
  Req,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { OperationsService } from './service/operations.service.js';
@Controller('api/v1/admin')
@RequireRole('admin')
export class OperationsController {
  constructor(private ops: OperationsService) {}
  @Get('health') async health() {
    await this.ops.health();
    return { status: 'ok' };
  }
  @Get('overview') @Header('Cache-Control', 'no-store') overview() {
    return this.ops.overview();
  }
  @Get('operations') @Header('Cache-Control', 'no-store') list(
    @Query('search') search = '',
  ) {
    return this.ops.panel(String(search).slice(0, 100));
  }
  @Patch('operations/settings') settings(
    @Req() r: SignedRequest,
    @Body() b: unknown,
  ) {
    return this.ops.settings(r.actor.id, b);
  }
  @Patch('operations/users/:id') change(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.ops.change(r.actor.id, id, b);
  }
}
