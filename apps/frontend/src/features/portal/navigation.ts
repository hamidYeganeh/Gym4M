import { categories, type Portal } from "@repo/api/resources/resources.dto";
import {
  TbStar,
  TbDiscount,
  TbWallet,
  TbSpeakerphone,
  TbCoin,
  TbMapPin,
  TbBarbell,
  TbBuilding,
  TbBallFootball,
  TbCalendarEvent,
  TbCertificate,
  TbChecklist,
  TbAdjustments,
  TbLayoutDashboard,
  TbUsers,
  TbUserCheck,
  TbInbox,
  TbPhoto,
  TbTrash,
  TbSettings,
  TbHistory,
  TbShieldCheck,
  TbKey,
  TbCategory,
  TbDatabase,
} from "@repo/icons";
export const domains = [
  ["locations", "تقسیمات کشوری", TbMapPin],
  ["sports", "ورزش‌ها", TbBallFootball],
  ["facilities", "امکانات و فضاها", TbBuilding],
  ["equipment", "تجهیزات", TbBarbell],
  ["admissions", "شرایط پذیرش", TbChecklist],
  ["booking", "قوانین رزرو", TbCalendarEvent],
  ["coaching", "مربیگری", TbCertificate],
  ["operations", "پشتیبانی و پیام‌ها", TbAdjustments],
] as const;
export const links = (domain: string) =>
  Object.entries(categories)
    .filter(([k]) => k.startsWith(domain + "/"))
    .map(([key, title]) => ({ key, title: title.split(" / ")[1] }));
type Item = [string, string, typeof TbMapPin];
export function sections(p: Portal): { title: string; items: Item[] }[] {
  const admin = p === "admin";
  return [
    {
      title: "نمای کلی",
      items: [
        [admin ? "/operations" : "", "داشبورد", TbLayoutDashboard],
        ["/crm", "ارتباط با مشتریان", TbUsers],
        ["/ads", "تبلیغات", TbSpeakerphone],
      ],
    },
    {
      title: admin ? "مدیریت خدمات" : "خدمات باشگاه",
      items: (admin
        ? [
            "tickets",
            "discount",
            "terms",
            "access",
          ]
        : [
            "members",
            "team",
            "calendar",
            "discount",
            "terms",
            "tickets",
          ]
      ).map((k): Item => [
        "/community/" + k,
        (
          {
            access: "دسترسی کارکنان",
            members: "اعضا و اشتراک‌ها",
            team: "مربیان",
            calendar: "تعطیلی و قیمت",
            tickets: "درخواست‌ها",
            reviews: "نظرات",
            discount: "تخفیف‌ها",
            terms: "قراردادها",
            content: "محتوا",
            credit: "اعتبار کیف پول",
          } as Record<string, string>
        )[k],
        (
          {
            tickets: TbInbox,
            discount: TbDiscount,
            reviews: TbStar,
            credit: TbWallet,
            content: TbSpeakerphone,
            access: TbShieldCheck,
            team: TbUserCheck,
            members: TbUsers,
            calendar: TbCalendarEvent,
          } as Record<string, typeof TbCertificate>
        )[k] ?? TbCertificate,
      ]),
    },
    ...(admin
      ? [
          {
            title: "کاربران و درخواست‌ها",
            items: [
              ["/users", "فهرست کاربران", TbUsers],
              ["/users/create", "افزودن کاربر", TbUserCheck],
              ["/users/trash", "زباله‌دان کاربران", TbTrash],
              ["/users/roles", "درخواست نقش", TbUserCheck],
              ["/account-requests", "درخواست‌های حساب", TbInbox],
            ] as Item[],
          },
        ]
      : []),
    {
      title: "باشگاه‌ها",
      items: (admin
        ? [
            ["/businesses", "باشگاه‌ها", TbBuilding],
            ["/businesses/create", "ایجاد باشگاه", TbBarbell],
            ["/business-applications","درخواست همکاری",TbInbox],
            ["/businesses/requests", "بررسی درخواست‌ها", TbInbox],
            ["/businesses/map", "نقشه باشگاه‌ها", TbMapPin],
            ["/businesses/trash", "زباله‌دان باشگاه‌ها", TbTrash],
          ]
        : [
            ["/clubs", "باشگاه‌های من", TbBuilding],
            ["/clubs/create", "ایجاد باشگاه", TbBarbell],
            ["/clubs/map", "نقشه باشگاه‌ها", TbMapPin],
            ["/clubs/slots", "مدیریت سانس‌ها", TbCalendarEvent],
            ["/clubs/bookings", "رزرو و پذیرش", TbChecklist],
            ["/clubs/requests", "درخواست‌های در حال بررسی", TbInbox],
          ]) as Item[],
    },
    { title: "امور مالی", items: [["/payments", "پرداخت‌ها و تسویه", TbCoin]] },
    {
      title: "اطلاعات پایه",
      items: [["/resources", "همه دسته‌ها", TbCategory]],
    },
    {
      title: "رسانه",
      items: [
        ["/media", "کتابخانه تصاویر", TbPhoto],
        ["/media/trash", "زباله‌دان", TbTrash],
      ],
    },
    ...(admin
      ? [
          {
            title: "مدیریت سامانه",
            items: [
              ["/operations/access", "دسترسی کاربران", TbKey],
              ["/operations/roles", "نقش‌ها و مجوزها", TbShieldCheck],
              ["/operations/activity", "گزارش فعالیت", TbHistory],
              ["/operations/settings", "تنظیمات عمومی", TbSettings],
            ] as Item[],
          },
        ]
      : []),
  ];
}

export function matchesMenuTitle(title: string, term: string) {
  const normalize = (value: string) =>
    value.replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/[\s‌]/g, "");
  return normalize(title).includes(normalize(term));
}
