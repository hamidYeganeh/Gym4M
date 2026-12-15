import type { Portal, Status } from "@repo/api/businesses/businesses.dto";
export const states: Record<Status, string> = {
  active: "فعال",
  pending: "در انتظار بررسی",
  draft: "پیش‌نویس",
  revision: "نیاز به اصلاح",
  suspended: "تعلیق",
  rejected: "رد شده",
  trash: "حذف شده",
};
export const days = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];
export const base = (p: Portal) =>
  p === "admin" ? "/admin/businesses" : "/business/clubs";
export const date = (value: string) =>
  new Date(value).toLocaleString("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  });
export const actions: Record<string, string> = {
  admit: "ثبت ورود",
  desk: "رزرو حضوری",
  staff: "دسترسی کارکنان",
  cancel: "لغو رزرو",
  create: "ایجاد",
  edit: "ویرایش",
  approve: "تأیید و انتشار",
  submit: "ارسال برای بررسی",
  reject: "رد درخواست",
  revise: "درخواست اصلاح",
  activate: "فعال‌سازی",
  suspend: "تعلیق",
  delete: "انتقال به زباله‌دان",
  restore: "بازیابی",
};
export const button =
  "inline-flex items-center justify-center gap-2 px-5 h-12 font-bold bg-primary text-gray-950 rounded-xl";
export const filter = "rounded-xl bg-gray-100 dark:bg-gray-800 px-4 h-12";
export const groups = {
  sports: ["رشته‌های ورزشی", "sports/disciplines"],
  services: ["خدمات", "facilities/service-types"],
  facilities: ["امکانات", "facilities/amenities"],
  equipment: ["تجهیزات", "equipment/items"],
} as const;
