import { ProgressTrackerWidget } from "./CapacityWidgets";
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
    <Card className="daily-widget">
      <div className="flex justify-between gap-4 flex-wrap items-center">
        <h5 className="flex items-center gap-2">
          <span
            className="grid place-items-center size-16 rounded-full"
            style={{ border: "4px solid var(--primary)" }}
          >
            <span className="grid place-items-center size-13 bg-white dark:bg-gray-900 rounded-full text-sm">
              {totals.capacity
                ? occupied.toLocaleString("fa-IR", { style: "percent" })
                : "—"}
            </span>
          </span>{" "}
          ظرفیت امروز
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
          ["ظرفیت آزاد", totals.capacity - totals.used],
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
      <ProgressTrackerWidget ratio={occupied} />
    </Card>
  );
}
