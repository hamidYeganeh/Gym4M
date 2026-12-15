import { z } from "zod";
export const schema = z.object({
  site_name: z.string().trim().min(1, "نام الزامی است").max(100),
  support_email: z.union([z.email(), z.literal("")]),
});
