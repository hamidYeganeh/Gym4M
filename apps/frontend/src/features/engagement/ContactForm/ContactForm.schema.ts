import { z } from "zod";
export const base = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید").max(80),
  phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید"),
  stage: z.enum(["lead", "contacted", "trial", "member", "lost"]),
  due: z.union([z.literal(""), z.iso.date()]),
  note: z.string().trim().min(2, "یادداشت را وارد کنید").max(800),
});
export const existing = base
  .omit({ name: true, phone: true })
  .extend({ name: z.string().optional(), phone: z.string().optional() });
export const schema = base;
