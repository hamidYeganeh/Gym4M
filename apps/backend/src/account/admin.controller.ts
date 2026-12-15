import {
  Controller,
  Get,
  Patch,
  Req,
  Body,
  Param,
  Header,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { AccountService } from './service/account.service.js';
@Controller('api/v1/admin/account-requests')
@RequireRole('admin')
export class AdminController {
  constructor(private service: AccountService) {}
  @Get() @Header('Cache-Control', 'no-store') list() {
    return this.service.pending();
  }
  @Patch(':id') resolve(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.service.resolve(r.actor.id, id, b);
  }
}
