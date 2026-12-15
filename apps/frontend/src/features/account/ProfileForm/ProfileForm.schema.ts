import { z } from "zod";

export const schema = z.object({
  firstname: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(80, "متن طولانی است"),
  lastname: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(80, "متن طولانی است"),
  city: z.string().trim().max(80),
});
