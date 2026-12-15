export const stages = {
  lead: "سرنخ",
  contacted: "تماس گرفته شد",
  trial: "جلسه آزمایشی",
  member: "عضو",
  lost: "منصرف",
};
export const states = {
  pending: "منتظر بررسی",
  approved: "در حال نمایش",
  paused: "متوقف",
  rejected: "رد شده",
  scheduled: "زمان‌بندی شده",
  ended: "پایان یافته",
  inactive: "باشگاه غیرفعال",
};
export const day = (v: string | null) =>
  v ? new Date(v).toLocaleDateString("fa-IR") : "—";
export const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tehran" });
