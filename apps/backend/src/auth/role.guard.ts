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
const RequiredRole = Reflector.createDecorator<Audience>();
@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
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
    return true;
  }
}
export const RequireRole = (role: Audience) =>
  applyDecorators(RequiredRole(role), UseGuards(RoleGuard));
