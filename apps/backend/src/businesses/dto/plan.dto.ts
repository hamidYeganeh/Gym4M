import { z } from 'zod';
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const planSchema = z
  .strictObject({
    from: z.iso.date(),
    to: z.iso.date(),
    weekdays: z.array(z.int().min(0).max(6)).min(1).max(7),
    duration: z.int().min(15).max(720),
    gap: z.int().min(0).max(180),
    capacity: z.int().min(1).max(10000),
    price: z.int().min(0).max(2000000000),
    start: clock.optional(),
    end: clock.optional(),
    exclude: z.array(z.iso.date()).max(93),
    peakStart: clock.optional(),
    peakEnd: clock.optional(),
    peakPrice: z.int().min(0).max(2000000000).optional(),
    confirm: z.string().length(64).optional(),
  })
  .refine(
    (p) =>
      p.from <= p.to &&
      Date.parse(p.to) - Date.parse(p.from) <= 92 * 86400000 &&
      (!p.start || !p.end || p.start < p.end) &&
      (p.peakPrice === undefined ||
        (!!p.peakStart && !!p.peakEnd && p.peakStart < p.peakEnd)),
  );
export type Plan = z.infer<typeof planSchema>;
