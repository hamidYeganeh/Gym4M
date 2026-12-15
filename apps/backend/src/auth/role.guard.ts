import { DatabaseService } from '../database/service/database.service.js';
import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
  UseGuards,
  applyDecorators,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService } from './service/auth.service.js';
import type { Audience } from './dto/auth.dto.js';
import { checkWrite, sessionCookie } from './routes.js';
export type SignedRequest = Request & {
  actor: Awaited<ReturnType<AuthService['authenticate']>>['user'];
};
export const UserPermission = Reflector.createDecorator<string>();
const RequiredRole = Reflector.createDecorator<Audience>();
@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private db: DatabaseService,
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}
  async canActivate(ctx: ExecutionContext) {
    const role = this.reflector.getAllAndOverride(RequiredRole, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!role) return false;
    const req = ctx.switchToHttp().getRequest<SignedRequest>();
    if (req.method !== 'GET') checkWrite(req);
    req.actor = (
      await this.auth.authenticate(role, sessionCookie(req, role), 'full')
    ).user;
    if (role === 'admin') {
      const section = req.originalUrl.split('?')[0].split('/')[4];
      const permission = this.reflector.get(UserPermission, ctx.getHandler());
      const rule = req.method === 'GET' ? section + '.read' : section;
      const check = await this.db
        .database()
        .query(
          "SELECT 1 FROM auth_users u JOIN admin_profiles p ON p.name=u.admin_profile WHERE u.id=$1 AND NOT u.blocked AND 'admin'=ANY(u.roles) AND p.permissions && ARRAY['*',$2,$3]::text[]",
          [req.actor.id, permission ?? section, permission ?? rule],
        );
      return !!check.rowCount;
    }
    return true;
  }
}
export const RequireRole = (role: Audience) =>
  applyDecorators(RequiredRole(role), UseGuards(RoleGuard));
