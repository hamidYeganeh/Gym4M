import { z } from "zod";
export const roleRejectionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "دلیل رد درخواست را بنویسید.")
    .max(500, "حداکثر ۵۰۰ نویسه مجاز است."),
});
