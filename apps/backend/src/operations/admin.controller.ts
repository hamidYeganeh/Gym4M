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
import { UserPermission, RequireRole, type SignedRequest } from '../auth/role.guard.js';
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
  @UserPermission('overview')
  @Get('operations/geography') @Header('Cache-Control', 'no-store') geography(
    @Query('days') days?: string,
  ) {
    return this.ops.geography(
      [7, 14, 30].includes(Number(days)) ? Number(days) : 30,
    );
  }
  @Get('operations/logs') @Header('Cache-Control', 'no-store') logs(
    @Query('q') q = '',
    @Query('page') page = '1',
  ) {
    return this.ops.logs(
      String(q).trim().slice(0, 100),
      Math.max(1, Math.min(100000, Math.floor(Number(page) || 1))),
    );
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
