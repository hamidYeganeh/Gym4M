import {
  Controller,
  Post,
  Patch,
  Body,
  Req,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  UserPermission,
  RequireRole,
  type SignedRequest,
} from '../auth/role.guard.js';
import { parseUsersQuery, parseProfile } from './dto/users.dto.js';
import { UsersService } from './service/users.service.js';
@Controller('api/v1/admin/users')
@RequireRole('admin')
export class AdminController {
  constructor(private readonly users: UsersService) {}
  @UserPermission('users.create')
  @Post()
  create(@Req() req: SignedRequest, @Body() body: unknown) {
    return this.users.save(req.actor.id, parseProfile(body));
  }
  @UserPermission('users.edit')
  @Patch(':userId')
  update(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.users.save(req.actor.id, parseProfile(body), id);
  }
  @Post(':userId/block') @UserPermission('users.block') block(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
  ) {
    return this.users.action(req.actor.id, id, 'block');
  }
  @Post(':userId/unblock') @UserPermission('users.block') unblock(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
  ) {
    return this.users.action(req.actor.id, id, 'unblock');
  }
  @Post(':userId/delete') @UserPermission('users.delete') delete(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
  ) {
    return this.users.action(req.actor.id, id, 'delete');
  }
  @Post(':userId/restore') @UserPermission('users.restore') restore(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
  ) {
    return this.users.action(req.actor.id, id, 'restore');
  }
  @Post(':userId/revoke') @UserPermission('users.block') revoke(
    @Req() req: SignedRequest,
    @Param('userId', ParseUUIDPipe) id: string,
  ) {
    return this.users.action(req.actor.id, id, 'revoke');
  }
  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: Record<string, unknown>) {
    return this.users.list(parseUsersQuery(query));
  }
  @Get('permissions') @Header('Cache-Control', 'no-store') permissions(
    @Req() req: SignedRequest,
  ) {
    return this.users.permissions(req.actor.id);
  }
  @Get(':userId')
  @Header('Cache-Control', 'no-store')
  details(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.users.details(userId);
  }
}
