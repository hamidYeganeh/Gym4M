export const categories: Record<string, string> = {
  province: "استان",
  city: "شهر",
  district: "منطقه",
  neighborhood: "محله",
  market: "محدوده فروش",
  venueType: "نوع مجموعه",
  sport: "رشته ورزشی",
  space: "نوع فضا",
  service: "نوع خدمت",
  model: "مدل فروش",
  group: "گروه تجهیزات",
  equipment: "تجهیزات",
  amenity: "امکانات رفاهی",
  admission: "شرایط پذیرش",
  cancellation: "سیاست لغو",
  rejection: "دلیل رد",
  closure: "علت تعطیلی",
  ticket: "دسته تیکت",
  message: "متن پیام",
};
export const parent: Record<string, string> = {
  city: "province",
  district: "city",
  neighborhood: "district",
  market: "city",
  sport: "venueType",
  space: "sport",
  service: "space",
  model: "service",
  equipment: "group",
};
export const multiple = ["sport", "space", "service", "model"];
type Field = [
  string,
  string,
  "number" | "text" | "boolean" | Record<string, string>,
];
const policy: Field[] = [["text", "متن نسخه", "text"]];
export const fields: Record<string, Field[]> = {
  market: [["sales", "فروش فعال", "boolean"]],
  model: [["mode", "شیوه فروش", { exclusive: "اختصاصی", capacity: "نفرمحور" }]],
  equipment: [
    ["unit", "واحد شمارش", "text"],
    ["count", "تعداد", "number"],
    [
      "state",
      "وضعیت",
      { ready: "آماده", repair: "در تعمیر", offline: "خارج از سرویس" },
    ],
  ],
  amenity: [
    [
      "access",
      "نوع دسترسی",
      { unknown: "نامشخص", free: "رایگان", paid: "پولی", absent: "ناموجود" },
    ],
    ["fee", "هزینه به ریال (فقط برای پولی)", "number"],
  ],
  admission: [
    ["audience", "گروه مجاز", "text"],
    ["level", "سطح", "text"],
    ["minAge", "حداقل سن", "number"],
    ["maxAge", "حداکثر سن", "number"],
    ["documents", "مدارک", "text"],
    ["gear", "وسایل لازم", "text"],
    ["mandatory", "الزامی", "boolean"],
  ],
  cancellation: policy,
  rejection: policy,
  closure: policy,
  ticket: policy,
  message: policy,
};
export const control =
  "block w-full rounded-lg border border-gray-400/40 bg-white p-2 dark:bg-gray-800";
