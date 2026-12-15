import { z } from "zod";

export const schema = z.object({
  status: z.enum(["completed", "rejected"]),
  response: z
    .string()
    .trim()
    .min(1, "این فیلد الزامی است")
    .max(1000, "متن طولانی است"),
});
