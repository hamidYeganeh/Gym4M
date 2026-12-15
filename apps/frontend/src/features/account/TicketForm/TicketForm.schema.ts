import { z } from "zod";

export const schema = z.object({
  kind: z.enum(["export", "correct", "delete"]),
  details: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(1000, "متن طولانی است"),
});
