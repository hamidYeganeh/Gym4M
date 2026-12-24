import { z } from "zod";
const text = (n: number) =>
  z.string().trim().max(n, "متن بیش از حد طولانی است");
export const schema = z.object({
  firstname: text(100).min(1, "نام را وارد کنید"),
  lastname: text(100).min(1, "نام خانوادگی را وارد کنید"),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (v) => /^(?:0|[+]98)?9[0-9]{9}$/.test(digits(v)),
      "شماره موبایل معتبر وارد کنید",
    ),
  email: text(254).refine(
    (v) => !v || z.email().safeParse(v).success,
    "ایمیل معتبر وارد کنید",
  ),
  latitude:z.number().min(-90).max(90).nullable(),longitude:z.number().min(-180).max(180).nullable(),
  cityId: z.string().nullable(),
  city: text(100),
  country: text(100),
  address: text(500),
  postalCode: text(10).refine(
    (v) => !v || /^[0-9]{10}$/.test(digits(v)),
    "کد پستی باید ۱۰ رقم باشد",
  ),
  avatarId: z.string().nullable(),
  tags: z.array(text(32).min(1)).max(12, "حداکثر ۱۲ برچسب"),
});
export const digits = (v: string) =>
  v.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15));
