import { z } from "zod";
const num = (min: number, max: number) =>
  z
    .string()
    .regex(/^\d+$/)
    .refine((n) => +n >= min && +n <= max);
const time = z.union([z.literal(""), z.iso.time()]);
export const schema = z
  .object({
    from: z.iso.date(),
    to: z.iso.date(),
    weekdays: z.array(z.number()).min(1),
    duration: num(15, 720),
    gap: num(0, 180),
    capacity: num(1, 10000),
    price: num(0, 2000000000),
    start: time,
    end: time,
    exclude: z.array(z.iso.date()),
    peakStart: time,
    peakEnd: time,
    peakPrice: z.union([z.literal(""), num(0, 2000000000)]),
  })
  .refine(
    (v) =>
      v.from <= v.to &&
      Date.parse(v.to) - Date.parse(v.from) <= 92 * 86400000 &&
      (!v.start || !v.end || v.start < v.end) &&
      (!v.peakPrice || (!!v.peakStart && v.peakStart < v.peakEnd)),
  );
