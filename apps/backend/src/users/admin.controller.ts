import {
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { RequireRole } from '../auth/role.guard.js';
import { parseUsersQuery } from './dto/users.dto.js';
import { UsersService } from './service/users.service.js';
@Controller('api/v1/admin/users')
@RequireRole('admin')
export class AdminController {
  constructor(private readonly users: UsersService) {}
  @Get()
  @Header('Cache-Control', 'no-store')
  list(@Query() query: Record<string, unknown>) {
    return this.users.list(parseUsersQuery(query));
  }
  @Get(':userId')
  @Header('Cache-Control', 'no-store')
  details(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.users.details(userId);
  }
}
