import { z } from "zod";
export const schema = z
  .object({
    starts: z.iso.datetime({ local: true }),
    ends: z.iso.datetime({ local: true }),
    capacity: z
      .string()
      .regex(/^\d+$/)
      .refine((n) => +n > 0 && +n <= 10000),
    price: z
      .string()
      .regex(/^\d+$/)
      .refine((n) => +n <= 2000000000),
  })
  .refine(
    (v) => Date.parse(v.starts + "+03:30") > Date.now() && v.starts < v.ends,
  );
