import { z } from 'zod';
const id = z.uuid(),
  text = z.string().trim().min(2);
export const kind = z.enum(['crm', 'ads']);
export const event = z.strictObject({ ad: id, clicked: z.boolean() });
export const command = z.discriminatedUnion('action', [
  z.strictObject({
    action: z.literal('contact'),
    club: id,
    member: id.optional(),
    contact: id.optional(),
    name: text.max(80).optional(),
    phone: z
      .string()
      .regex(/^09\d{9}$/)
      .optional(),
    stage: z.enum(['lead', 'contacted', 'trial', 'member', 'lost']),
    due: z.iso.date().nullable(),
    note: text.max(800),
  }),
  z.strictObject({
    action: z.literal('ad'),
    club: id,
    title: text.max(64),
    copy: text.max(180),
    starts: z.iso.datetime(),
    ends: z.iso.datetime(),
  }),
  z.strictObject({
    action: z.literal('status'),
    club: id,
    id,
    state: z.enum(['approved', 'paused', 'rejected', 'pending']),
    reason: text.max(180).optional(),
  }),
]);
