import { z } from "zod";
export const schema = z.object({
  phone: z.string().regex(/^09\d{9}$/, "شماره معتبر با ۰۹ وارد کنید"),
  amount: z
    .number({ error: "عدد وارد کنید" })
    .int("عدد صحیح وارد کنید")
    .min(1, "حداقل 1")
    .max(100000000, "حداکثر 100000000"),
  receipt: z
    .string()
    .trim()
    .min(2, "حداقل دو نویسه وارد کنید")
    .max(90, "متن طولانی است"),
});
