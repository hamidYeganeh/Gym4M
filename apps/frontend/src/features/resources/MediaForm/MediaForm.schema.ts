import { z } from "zod";
export const schema = z.object({
  description: z.string().trim().max(3000, "شرح تصویر حداکثر ۳۰۰۰ نویسه است"),
});
