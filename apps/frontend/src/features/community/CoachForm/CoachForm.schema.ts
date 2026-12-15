import { z } from "zod";
export const schema = z.object({
  phone: z.string().regex(/^09\d{9}$/, "شماره معتبر با ۰۹ وارد کنید"),
});
