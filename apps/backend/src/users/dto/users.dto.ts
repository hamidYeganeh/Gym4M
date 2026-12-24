import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
function positive(value: unknown, fallback: number, max: number) {
  if (value === undefined) return fallback;
  if (
    typeof value !== 'string' ||
    !/^\d+$/.test(value) ||
    Number(value) < 1 ||
    Number(value) > max
  )
    throw new BadRequestException();
  return Number(value);
}
export function parseUsersQuery(query: Record<string, unknown>) {
  const page = positive(query.page, 1, 1000000);
  const pageSize = positive(query.pageSize, 10, 100);
  const { search = '', role = '' } = query;
  if (
    typeof search !== 'string' ||
    search.length > 120 ||
    typeof role !== 'string' ||
    !['', 'user', 'admin', 'business', 'coach'].includes(role)
  )
    throw new BadRequestException();
  const term = search
    .trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) =>
      String(d.charCodeAt(0) & 15),
    );
  const { status = '', sort = '', order = '' } = query;
  if (
    !z.enum(['', 'active', 'blocked', 'trash']).safeParse(status).success ||
    !z
      .enum(['', 'name', 'email', 'city', 'blocked', 'phoneNumber'])
      .safeParse(sort).success ||
    !z.enum(['', 'asc', 'desc']).safeParse(order).success
  )
    throw new BadRequestException();
  return {
    status,
    sort: String(sort),
    descending: order === 'desc',
    term,
    role,
    pageSize,
    offset: (page - 1) * pageSize,
  };
}
export type UsersQuery = ReturnType<typeof parseUsersQuery>;

const profileSchema = z.strictObject({
  firstname: z.string().trim().min(1).max(100),
  lastname: z.string().trim().min(1).max(100),
  phoneNumber: z.string().regex(/^\+989[0-9]{9}$/),
  email: z.union([z.email().max(254), z.literal('')]),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  cityId: z.uuid().nullable().optional(),
  city: z.string().trim().max(100),
  country: z.string().trim().max(100),
  address: z.string().trim().max(500),
  postalCode: z.string().regex(/^(?:[0-9]{10})?$/),
  tags: z.array(z.string().trim().min(1).max(32)).max(12),
  avatarId: z.uuid().nullable(),
});
export type ProfileInput = z.infer<typeof profileSchema>;
export function parseProfile(body: unknown) {
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) throw new BadRequestException();
  return parsed.data;
}
