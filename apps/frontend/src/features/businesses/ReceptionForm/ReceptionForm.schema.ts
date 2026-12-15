import { z } from "zod";
const phone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15)))
  .pipe(z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید"));
export const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("desk"),
    phone,
    slot: z.string().uuid("یک سانس انتخاب کنید"),
  }),
  z.object({
    action: z.literal("staff"),
    phone,
    level: z.enum(["manager", "reception", "remove"]),
  }),
  z.object({
    action: z.literal("admit"),
    ticket: z.string().trim().uuid("کد بلیت معتبر نیست"),
  }),
]);
