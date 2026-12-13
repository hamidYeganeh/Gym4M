import { BadRequestException } from '@nestjs/common';
import { phoneFrom } from '../../auth/dto/auth.dto.js';
function field(value: unknown, max: number) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new BadRequestException();
  return value.trim();
}
function roleFrom(value: unknown) {
  if (value === 'owner') return 'business';
  if (value === 'business' || value === 'coach') return value;
  throw new BadRequestException();
}
export interface ApplicationDto {
  role?: unknown;
  requestedRole?: unknown;
  info?: { name?: unknown; phoneNumber?: unknown; description?: unknown };
  name?: unknown;
  phoneNumber?: unknown;
  description?: unknown;
}
export function application(body: ApplicationDto) {
  const info = body?.info ?? body;
  return {
    role: roleFrom(body?.role ?? body?.requestedRole),
    name: field(info?.name, 120),
    phone: phoneFrom(info?.phoneNumber),
    description: field(info?.description, 2000),
  };
}
export interface DecisionDto {
  status?: unknown;
  reason?: unknown;
}
export function decision(body: DecisionDto) {
  if (body?.status === 'accepted') return { status: body.status, reason: null };
  if (body?.status === 'rejected')
    return { status: body.status, reason: field(body.reason, 500) };
  throw new BadRequestException();
}
export function filters(query: Record<string, string>) {
  const page = Number(query.page ?? 1);
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 1000000 ||
    (query.status !== undefined &&
      !['pending', 'accepted', 'rejected'].includes(query.status))
  )
    throw new BadRequestException();
  return {
    page,
    status: query.status ?? null,
    role: query.role === undefined ? null : roleFrom(query.role),
  };
}
