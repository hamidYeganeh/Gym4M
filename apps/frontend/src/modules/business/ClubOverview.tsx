"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import DailyCapacity from "@/features/businesses/DailyCapacity";
import { useState } from "react";
import Link from "next/link";
import Card from "@repo/ui/kit/Card";
import { useClubs, useReport } from "@repo/api/businesses/businesses.hooks";
import { button, filter, date } from "@/features/businesses/labels";
import { StatusBadge } from "@/features/businesses/ClubList";
import { TbBuilding, TbCalendarEvent, TbTicket, TbCoin } from "react-icons/tb";
export default function ClubOverview() {
  const { list } = useClubs("business");
  const report = useReport("business");
  const [days, setDays] = useRouteValue<number>("days", 7);
  const [today] = useState(() =>
    Math.floor((Date.now() + 12600000) / 86400000),
  );
  const clubs = (list.data ?? []).filter((c) => c.status !== "trash");
  const bookings = (report.data ?? []).filter(
    (b) =>
      !b.cancelled &&
      today - Math.floor((Date.parse(b.date) + 12600000) / 86400000) < days,
  );
  const chart = Array.from({ length: days }, (_, i) => {
    const day = today - days + i + 1;
    return {
      label: new Date(day * 86400000).toLocaleDateString("fa-IR", {
        day: "numeric",
        month: "short",
      }),
      value: bookings.filter(
        (b) => Math.floor((Date.parse(b.date) + 12600000) / 86400000) === day,
      ).length,
    };
  });
  const max = Math.max(1, ...chart.map((d) => d.value));
  return (
    <div className="space-y-5">
      <div className="flex gap-3 flex-wrap items-center">
        <h3 className="me-auto">عملکرد باشگاه‌ها</h3>
        <ListTools>
          <KitSelect
            className={filter}
            value={days}
            aria-label="بازه زمانی"
            onChange={(e) => setDays(+e.target.value)}
          >
            {[7, 14, 30].map((n) => (
              <option key={n} value={n}>
                {n.toLocaleString("fa-IR")} روز اخیر
              </option>
            ))}
          </KitSelect>
        </ListTools>
        <Link className={button} href="/business/clubs/create">
          افزودن باشگاه
        </Link>
      </div>
      {list.data && (
        <DailyCapacity clubs={list.data} href="/business/clubs/bookings" />
      )}
      {list.isError || report.isError ? (
        <p role="alert">دریافت گزارش انجام نشد.</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {(
              [
                ["باشگاه‌ها", clubs.length, TbBuilding, "bg-sky-200"],
                [
                  "سانس‌های پیش رو",
                  clubs.reduce((n, c) => n + c.slots, 0),
                  TbCalendarEvent,
                  "bg-purple-200",
                ],
                ["رزروها", bookings.length, TbTicket, "bg-emerald-200"],
                [
                  "ارزش رزروها (تومان)",
                  bookings.reduce((n, b) => n + b.amount, 0),
                  TbCoin,
                  "bg-orange-200",
                ],
              ] as const
            ).map(([title, n, Icon, color]) => (
              <Card key={title} className="pulse-stat">
                <Icon
                  className={
                    "float-left rounded-full p-2 text-gray-900 " + color
                  }
                  size={40}
                />
                {title}
                <h4 className="mt-3">
                  {list.isPending || report.isPending
                    ? "—"
                    : n.toLocaleString("fa-IR")}
                </h4>
              </Card>
            ))}
          </div>
          <div className="grid xl:grid-cols-[2fr_1fr] gap-5">
            <Card>
              <h5>روند رزروها</h5>
              <div
                dir="ltr"
                className="h-60 mt-5 flex items-end justify-around border-b gap-1"
              >
                {chart.map((d) => (
                  <div
                    key={d.label}
                    title={d.label + " • " + d.value}
                    className="flex-1 max-w-10 rounded-t-lg bg-blue-500 hover:bg-primary"
                    style={{ height: Math.max(1, (95 * d.value) / max) + "%" }}
                  />
                ))}
              </div>
              <div dir="ltr" className="flex justify-between mt-3">
                <span>{chart[0]?.label}</span>
                <span>{chart.at(-1)?.label}</span>
              </div>
            </Card>
            <Card>
              <h5 className="mb-4">باشگاه‌های من</h5>
              {clubs.slice(0, 5).map((c) => (
                <Link
                  className="flex items-center justify-between py-4 border-b"
                  key={c.id}
                  href={"/business/clubs/" + c.id}
                >
                  {c.profile.name}
                  <StatusBadge status={c.status} />
                </Link>
              ))}
              <Link
                className="inline-block mt-5 text-blue-500"
                href="/business/clubs"
              >
                مشاهده همه
              </Link>
            </Card>
          </div>
          <Card>
            <div className="flex justify-between mb-4">
              <h5>آخرین رزروها</h5>
              <Link href="/business/clubs/slots">مدیریت سانس‌ها</Link>
            </div>
            {!bookings.length && <p>رزروی در این بازه ثبت نشده است.</p>}
            {bookings.slice(0, 7).map((b) => (
              <Link
                className="grid sm:grid-cols-4 gap-2 py-4 border-b"
                key={b.id}
                href={"/business/clubs/" + b.clubId + "/bookings"}
              >
                <strong>{b.customer}</strong>
                <span>{b.club}</span>
                <span>{date(b.date)}</span>
                <span>{b.amount.toLocaleString("fa-IR")} تومان</span>
              </Link>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}
