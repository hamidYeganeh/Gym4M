import Link from "next/link";
import {
  TbArrowUpLeft,
  TbCalendarEvent,
  TbTicket,
  TbBuilding,
  TbInbox,
  TbUsers,
  TbHistory,
} from "@repo/icons";
const shortcuts = {
  business: [
    ["clubs/bookings", "پذیرش", TbTicket],
    ["clubs/slots", "تقویم سانس‌ها", TbCalendarEvent],
    ["clubs", "باشگاه‌ها", TbBuilding],
  ],
  admin: [
    ["businesses/requests", "درخواست باشگاه", TbInbox],
    ["users", "کاربران", TbUsers],
    ["operations/activity", "گزارش فعالیت", TbHistory],
  ],
} as const;
export default function DashboardHeader({
  portal,
  name,
}: {
  portal: keyof typeof shortcuts;
  name?: string;
}) {
  return (
    <header className="dashboard-header">
      <div>
        <small>{portal === "admin" ? "مدیریت سامانه" : "پنل باشگاه"}</small>
        <h3>
          {name
            ? "سلام، " + name
            : portal === "admin"
              ? "داشبورد مدیریت"
              : "داشبورد کسب‌وکار"}
        </h3>
      </div>
      <div>
        {shortcuts[portal].map(([path, label, Icon]) => (
          <Link key={path} href={"/" + portal + "/" + path}>
            <Icon aria-hidden />
            {label}
            <TbArrowUpLeft aria-hidden />
          </Link>
        ))}
      </div>
    </header>
  );
}
