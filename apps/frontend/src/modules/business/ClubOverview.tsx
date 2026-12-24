"use client";
import Records from "@/components/shared/Records";
import { DailyBars } from "@/features/portal/Charts";
import KitSelect from "@/components/shared/KitSelect";
import { ListTools, useRouteValue } from "@/features/portal/ListTools";
import DailyCapacity from "@/features/businesses/DailyCapacity";
import { useState } from "react";
import Link from "next/link";
import Card from "@repo/ui/kit/Card";
import { useClubs, useReport } from "@repo/api/businesses/businesses.hooks";
import { button, filter, date } from "@/features/businesses/labels";
import { StatusBadge } from "@/features/businesses/ClubList";
import { TbBuilding, TbCalendarEvent, TbTicket, TbCoin } from "@repo/icons";
export default function ClubOverview() {
  const { list } = useClubs("business");
  const report = useReport("business");
  const [range, setDays] = useRouteValue<number>("days", 7);
  const days = [7, 14, 30].includes(range) ? range : 7;
  const [today] = useState(() =>
    Math.floor((Date.now() + 12600000) / 86400000),
  );
  const [search, find] = useState("");
  const [cell, focus] = useState<number>();
  const clubs = (list.data ?? []).filter((c) => c.status !== "trash");
  const bookings = (report.data ?? []).filter(
    (b) =>
      !b.cancelled &&
      Math.floor((Date.parse(b.date) + 12600000) / 86400000) <= today &&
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

  const matches = (value: string) => value.includes(search.trim());
  const weekly = chart.slice(-7);
  const scheduled = bookings.filter((b) => matches(b.customer + " " + b.club));
  const buckets = Array.from({ length: 21 }, (_, i) =>
    scheduled.filter((b) => {
      const t = Date.parse(b.date) + 12600000;
      return (
        Math.floor(t / 86400000) === today - 6 + (i % 7) &&
        Math.floor(new Date(t).getUTCHours() / 8) === Math.floor(i / 7)
      );
    }),
  );
  const maximum = Math.max(1, ...buckets.map((b) => b.length));
  return (
    <div className="space-y-5 rounded-3xl bg-gray-100 dark:bg-gray-950 p-3 lg:p-6">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <input
          type="search"
          className="min-w-0 max-w-full border-b py-3 bg-transparent text-xl"
          placeholder="جستجوی باشگاه یا مشتری…"
          value={search}
          onChange={(e) => {
            find(e.target.value);
            focus(undefined);
          }}
        />
        <div className="flex gap-4 rounded-full bg-white dark:bg-gray-900 p-3">
          <Link href="/business/clubs">باشگاه‌ها</Link>
          <Link href="/business/clubs/bookings">رزروها</Link>
          <Link href="/business/clubs/slots">سانس‌ها</Link>
        </div>
      </div>
      <div className="flex gap-3 flex-wrap items-center">
        <h3 className="me-auto text-lg sm:text-2xl">عملکرد باشگاه‌ها</h3>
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

      {list.isError || report.isError ? (
        <p role="alert">دریافت گزارش انجام نشد.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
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
          <div className="grid xl:grid-cols-[5fr_7fr] gap-4">
            <div className="min-w-0">
              {list.data && (
                <DailyCapacity clubs={clubs} href="/business/clubs/bookings" />
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Link
                href="/business/clubs/slots"
                className="rounded-3xl bg-primary text-gray-950 p-5 flex flex-col justify-between"
              >
                <h5 className="text-inherit">مدیریت سانس‌ها ←</h5>
                <span className="text-4xl">
                  {clubs
                    .reduce((n, c) => n + c.slots, 0)
                    .toLocaleString("fa-IR")}
                </span>
                سانس پیش رو
              </Link>
              <Card>
                <h5>آخرین مشتری‌ها</h5>
                {scheduled.slice(0, 3).map((b) => (
                  <Link
                    className="block my-3"
                    key={b.id}
                    href={"/business/clubs/" + b.clubId + "/bookings"}
                  >
                    {b.customer} · {b.club}
                  </Link>
                ))}
                {!scheduled.length && "رزروی یافت نشد"}
              </Card>
            </div>
            <Card className="min-w-0">
              <h5>روند رزروها</h5>
              <DailyBars data={chart} series="رزرو" />
            </Card>
            <Card>
              <h5>زمان ثبت رزروها · هفت روز اخیر</h5>
              <div className="grid grid-cols-7 gap-1 my-4">
                {weekly.map((d) => (
                  <span className="text-xs text-center" key={d.label}>
                    {d.label}
                  </span>
                ))}
                {buckets.map((rows, i) => (
                  <button
                    key={i}
                    aria-label={
                      weekly[i % 7]?.label + " ساعت " + Math.floor(i / 7) * 8
                    }
                    onClick={() => focus(i === cell ? undefined : i)}
                    className={
                      "rounded-full aspect-square max-w-12 w-full mx-auto border border-dashed " +
                      (cell === i ? "ring-2 ring-primary" : "")
                    }
                    style={{
                      background: rows.length
                        ? "color-mix(in srgb,var(--primary) " +
                          (20 + (70 * rows.length) / maximum) +
                          "%,transparent)"
                        : undefined,
                    }}
                  >
                    {rows.length.toLocaleString("fa-IR")}
                  </button>
                ))}
              </div>
              <p>
                {cell == null
                  ? "ردیف‌ها از بالا · ۰ تا ۸، ۸ تا ۱۶، ۱۶ تا ۲۴"
                  : weekly[cell % 7]?.label +
                    " · ساعت " +
                    Math.floor(cell / 7) * 8 +
                    " تا " +
                    (Math.floor(cell / 7) + 1) * 8 +
                    " · " +
                    buckets[cell]?.length +
                    " رزرو"}
              </p>
            </Card>
          </div>
          <div className="grid gap-5">
            <Card>
              <h5 className="mb-4">باشگاه‌های من</h5>
              <Records
                rows={clubs.filter((c) => matches(c.profile.name)).slice(0, 5)}
                fields={[
                  [
                    "باشگاه",
                    (c) => (
                      <Link href={"/business/clubs/" + c.id}>
                        {c.profile.name}
                      </Link>
                    ),
                  ],
                  ["وضعیت", (c) => <StatusBadge status={c.status} />],
                ]}
              />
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
            <Records
              rows={(cell == null ? scheduled : (buckets[cell] ?? [])).slice(
                0,
                7,
              )}
              fields={[
                [
                  "مشتری",
                  (r) => (
                    <Link href={"/business/clubs/" + r.clubId + "/bookings"}>
                      {r.customer}
                    </Link>
                  ),
                ],
                ["باشگاه", (r) => r.club],
                ["تاریخ", (r) => date(r.date)],
                ["مبلغ (تومان)", (r) => r.amount.toLocaleString("fa-IR")],
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
}
