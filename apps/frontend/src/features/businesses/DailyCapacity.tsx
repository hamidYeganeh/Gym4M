import Link from "next/link";
import Card from "@repo/ui/kit/Card";
import type { Club } from "@repo/api/businesses/businesses.dto";
import { TbCalendarEvent, TbArrowLeft } from "react-icons/tb";
export default function DailyCapacity({
  clubs,
  href,
}: {
  clubs: Club[];
  href: string;
}) {
  const totals = clubs.reduce(
    (t, c) => {
      if (c.status === "active" && c.today) {
        t.capacity += c.today.capacity;
        t.used += c.today.used;
        t.admitted += c.today.admitted;
      }
      return t;
    },
    { capacity: 0, used: 0, admitted: 0 },
  );
  const occupied = totals.capacity ? totals.used / totals.capacity : 0;
  return (
    <Card>
      <div className="flex justify-between gap-4 flex-wrap items-center">
        <h5 className="flex items-center gap-2">
          <TbCalendarEvent size={22} /> ظرفیت امروز
        </h5>
        <Link className="inline-flex items-center gap-2 font-bold" href={href}>
          رزرو و پذیرش
          <TbArrowLeft />
        </Link>
      </div>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mt-5">
        {[
          ["کل ظرفیت", totals.capacity],
          ["رزرو و نگهداشت", totals.used],
          ["ورود ثبت‌شده", totals.admitted],
          ["نرخ اشغال", occupied.toLocaleString("fa-IR", { style: "percent" })],
        ].map(([title, v]) => (
          <div
            key={title}
            className="rounded-xl bg-gray-100 dark:bg-gray-800 px-4 py-3"
          >
            {title}
            <h4 className="mt-1">{v?.toLocaleString("fa-IR")}</h4>
          </div>
        ))}
      </div>
      <div className="mt-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden h-2">
        <div
          className="bg-primary h-full"
          style={{ width: Math.min(100, occupied * 100) + "%" }}
        />
      </div>
    </Card>
  );
}
