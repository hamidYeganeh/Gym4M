import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
export function parse<T>(schema: z.ZodType<T>, body: unknown) {
  const result = schema.safeParse(body);
  if (!result.success) throw new BadRequestException();
  return result.data;
}
const name = z.string().trim().min(1).max(80);
export const profile = z.strictObject({
  firstname: name,
  lastname: name,
  city: z.string().trim().max(80),
});
export const ticket = z.strictObject({
  kind: z.enum(['correct', 'export', 'delete']),
  details: z.string().trim().min(1).max(1000),
});
export const resolution = z.strictObject({
  status: z.enum(['completed', 'rejected']),
  response: z.string().trim().min(1).max(1000),
});
export const codes = z.strictObject({
  id: z.uuid(),
  oldCode: z.string().regex(/^\d{6}$/),
  newCode: z.string().regex(/^\d{6}$/),
});
