import { z } from "zod";
export const schema = z.object({
  club:z.union([z.uuid(),z.literal("")]).optional(),
  code: z
    .string()
    .regex(/^[A-Za-z0-9_-]{3,24}$/, "۳ تا ۲۴ حرف لاتین، عدد، خط تیره یا زیرخط"),
  percent: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(1, "حداقل 1")
    .max(99, "حداکثر 99"),
  days: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(1, "حداقل 1")
    .max(730, "حداکثر 730"),
});
