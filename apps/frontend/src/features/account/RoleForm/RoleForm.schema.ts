import { z } from "zod";

export const schema = z.object({
  role: z.enum(["business", "coach"]),
  name: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(80, "متن طولانی است"),
  description: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(1000, "متن طولانی است"),
});
