import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { CatalogService } from './service/catalog.service.js';
@Controller('api/v1/admin/catalog')
@RequireRole('admin')
export class AdminController {
  constructor(private readonly catalog: CatalogService) {}
  @Get() @Header('Cache-Control', 'no-store') list() {
    return this.catalog.list();
  }
  @Get(':id/history') @Header('Cache-Control', 'no-store') history(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.catalog.history(id);
  }
  @Post() create(@Body() body: unknown, @Req() req: SignedRequest) {
    return this.catalog.save(req.actor.id, body);
  }
  @Patch(':id') update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
    @Req() req: SignedRequest,
  ) {
    return this.catalog.save(req.actor.id, body, id);
  }
}
