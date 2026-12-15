import { z } from 'zod';
const phone = z
  .string()
  .regex(/^09[0-9]{9}$/)
  .transform((v) => '+98' + v.slice(1));
export const reception = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('admit'), ticket: z.uuid() }),
  z.strictObject({ action: z.literal('cancel'), booking: z.uuid() }),
  z.strictObject({ action: z.literal('desk'), slot: z.uuid(), phone }),
  z.strictObject({
    action: z.literal('staff'),
    phone,
    level: z.enum(['manager', 'reception', 'remove']),
  }),
]);
