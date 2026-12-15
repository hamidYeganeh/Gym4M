import { z } from "zod";
export const schema = z.object({
  phone: z.string().regex(/^09\d{9}$/, "شماره معتبر با ۰۹ وارد کنید"),
  label: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(90, "متن طولانی است"),
  days: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(1, "حداقل 1")
    .max(730, "حداکثر 730"),
  count: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(0, "حداقل 0")
    .max(999, "حداکثر 999"),
});
