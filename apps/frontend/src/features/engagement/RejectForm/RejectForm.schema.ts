import { z } from "zod";
export const schema = z.object({
  reason: z.string().trim().min(2, "دلیل رد را بنویسید").max(180),
});
