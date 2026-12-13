import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  Req,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { RolesService } from './service/roles.service.js';
import type { DecisionDto } from './dto/role.dto.js';
@Controller('api/v1/admin/users/roles')
@RequireRole('admin')
export class AdminController {
  constructor(private readonly roles: RolesService) {}
  @Get() @Header('Cache-Control', 'no-store') list(
    @Query() query: Record<string, string>,
  ) {
    return this.roles.list(query);
  }
  @Get(':id') @Header('Cache-Control', 'no-store') details(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.roles.details(id);
  }
  @Patch(':id') decide(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: DecisionDto,
    @Req() req: SignedRequest,
  ) {
    return this.roles.decide(id, req.actor.id, body);
  }
}
