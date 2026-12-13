import { z } from "zod";
export const roleRejectionSchema = z.object({
  reason: z.string().trim().min(1, "Enter a rejection reason.").max(500),
});
