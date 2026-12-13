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
  return { term, role, pageSize, offset: (page - 1) * pageSize };
}
export type UsersQuery = ReturnType<typeof parseUsersQuery>;
