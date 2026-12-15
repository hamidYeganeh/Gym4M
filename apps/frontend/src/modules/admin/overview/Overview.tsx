"use client";
import DailyCapacity from "@/features/businesses/DailyCapacity";
import { useState } from "react";
import dynamic from "next/dynamic";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { TbCoin, TbTicket, TbBuildingStore, TbBarbell } from "react-icons/tb";
import {
  mapBookings,
  metrics,
  rank,
  fa,
  regions,
  dateLabel,
  revenue,
  type Booking,
} from "./sample";
import { useReport, useClubs } from "@repo/api/businesses/businesses.hooks";
import { Stats } from "@/features/businesses/ClubList";
import Bookings from "./Bookings";
const Chart = dynamic(() => import("../components/shared/Chart"), {
  ssr: false,
});
const selectStyle = "min-w-0 rounded-xl p-3 bg-gray-100 dark:bg-gray-800";
const colors = [
  "bg-sky-200",
  "bg-emerald-200",
  "bg-purple-200",
  "bg-orange-200",
];
const labels = ["ارزش رزرو (میلیون تومان)", "تعداد رزرو", "باشگاه دارای رزرو"];
function Trend({
  rows,
  previous,
  days,
}: {
  rows: Booking[];
  previous: Booking[];
  days: number;
}) {
  const [metric, setMetric] = useState(0);
  const before = metrics(previous);
  const dates = Array.from({ length: days }, (_, i) => days - i - 1);
  const values = dates.map(
    (day) => metrics(rows.filter((row) => row.day === day))[metric]!,
  );
  return (
    <Card>
      <h5 className="mb-5">نمای کلی عملکرد</h5>
      <div className="grid sm:grid-cols-3 gap-2 p-2 rounded-2xl bg-gray-100 dark:bg-gray-800 mb-6">
        {metrics(rows).map((n, i) => {
          const Icon = [TbCoin, TbTicket, TbBuildingStore][i]!;
          const delta = before[i] ? 100 * (n / before[i]! - 1) : null;
          return (
            <button
              key={i}
              aria-pressed={metric === i}
              onClick={() => setMetric(i)}
              className="rounded-xl text-start p-4 cursor-pointer aria-pressed:bg-white dark:aria-pressed:bg-gray-700 aria-pressed:shadow-md"
            >
              <span
                className={
                  "float-left grid place-items-center size-10 rounded-full text-gray-900 " +
                  colors[i]
                }
              >
                <Icon size={22} />
              </span>
              <span className="text-xs">{labels[i]}</span>
              <strong className="block text-2xl my-3 heading-text">
                {fa(n)}
              </strong>
              <span
                dir="ltr"
                className={
                  delta !== null && delta < 0
                    ? "text-red-500"
                    : "text-emerald-600 dark:text-emerald-400"
                }
              >
                {delta === null
                  ? "—"
                  : (delta > 0 ? "+" : "") + fa(delta) + "٪"}
              </span>{" "}
              <span className="text-xs">نسبت به دوره قبل</span>
            </button>
          );
        })}
      </div>
      <div dir="ltr" className="min-h-80">
        <Chart
          type="line"
          height={320}
          series={[{ name: labels[metric], data: values }]}
          customOptions={{
            colors: ["#438cff"],
            stroke: { curve: "smooth", width: 3 },
            xaxis: {
              categories: dates.map(dateLabel),
              tickAmount: 6,
              labels: { rotate: 0 },
            },
            yaxis: { labels: { formatter: fa } },
            chart: {
              toolbar: { show: false },
              fontFamily: "inherit",
              zoom: { enabled: false },
            },
          }}
        />
      </div>
    </Card>
  );
}
function Geography({
  rows,
  province,
  choose,
  chooseCity,
}: {
  rows: Booking[];
  province: string;
  choose: (s: string) => void;
  chooseCity: (s: string) => void;
}) {
  const [cities, setCities] = useState(false);
  const counts = new Map(rank(rows, "province"));
  const max = Math.max(1, ...counts.values());
  const area = rows.filter((row) => !province || row.province === province);
  const byCity = cities || !!province;
  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h5>پراکندگی رزروها در ایران</h5>
        <select
          className={selectStyle}
          aria-label="رتبه‌بندی"
          value={byCity ? "city" : "province"}
          onChange={(e) => {
            setCities(e.target.value === "city");
            if (province) choose("");
          }}
        >
          <option value="province">استان‌ها</option>
          <option value="city">شهرها</option>
        </select>
      </div>
      <div className="grid sm:grid-cols-2 items-center gap-5">
        <svg
          viewBox="0 0 505 460"
          aria-label="نقشه استان‌های ایران"
          className="w-full max-h-80"
        >
          {regions.map(({ name, path }) => (
            <path
              key={name}
              d={path}
              strokeWidth="1.4"
              className="cursor-pointer stroke-white dark:stroke-gray-900 hover:fill-primary hover:fill-opacity-100"
              fill={province === name ? "#2563eb" : "#438cff"}
              fillOpacity={
                province === name
                  ? 1
                  : 0.14 + 0.86 * Math.sqrt((counts.get(name) ?? 0) / max)
              }
              onClick={() => choose(name === province ? "" : name)}
            >
              <title>
                {name} • {fa(counts.get(name) ?? 0)} رزرو
              </title>
            </path>
          ))}
        </svg>
        <div className="max-h-80 overflow-auto px-2">
          {rank(area, byCity ? "city" : "province").map(([name, count]) => {
            const share = (100 * count) / area.length;
            return (
              <button
                className="block w-full text-start py-3 cursor-pointer hover:text-blue-500"
                key={name}
                onClick={() => (byCity ? chooseCity(name) : choose(name))}
              >
                {name}
                <strong className="float-left">{fa(share)}٪</strong>
                <span className="block mt-2 rounded-full bg-gray-100 dark:bg-gray-700">
                  <span
                    className="block rounded-full bg-blue-500 h-2"
                    style={{ width: share + "%" }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
function Leaders({
  rows,
  choose,
}: {
  rows: Booking[];
  choose: (s: string) => void;
}) {
  const [all, setAll] = useState(false);
  const list = rank(rows, "club");
  return (
    <Card>
      <div className="flex justify-between items-center mb-3">
        <h5>باشگاه‌های برتر</h5>
        {list.length > 6 && (
          <Button size="sm" onClick={() => setAll(!all)}>
            {all ? "نمایش کمتر" : "مشاهده همه"}
          </Button>
        )}
      </div>
      <div className="max-h-96 overflow-auto">
        {list.slice(0, all ? undefined : 6).map(([name, n], i) => (
          <button
            key={name}
            onClick={() => choose(name)}
            className="flex items-center gap-3 w-full text-start py-3 cursor-pointer hover:text-blue-500"
          >
            <span className={"rounded-xl p-2 text-gray-900 " + colors[i % 4]}>
              <TbBarbell size={21} />
            </span>
            <strong>{name}</strong>
            <span className="ms-auto text-xs whitespace-nowrap bg-emerald-100 text-emerald-800 rounded-lg p-1.5">
              {fa(n)} رزرو
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}
function Sales({ rows, target }: { rows: Booking[]; target: number }) {
  const total = rows.filter((r) => !r.cancelled).length;
  const percent = target ? Math.round((100 * total) / target) : 0;
  return (
    <>
      <Card>
        <h5>سهم رزروهای لغو نشده</h5>
        <div className="flex items-center justify-between gap-2 mt-5">
          <div>
            <h3>{fa(total)}</h3>از {fa(target)} رزرو
          </div>
          <div
            className="rounded-full size-20 grid place-items-center shrink-0"
            style={{
              background:
                "conic-gradient(#438cff " + percent + "%, #94a3b82b 0)",
            }}
          >
            <strong className="size-[68px] bg-white dark:bg-gray-900 grid place-items-center rounded-full">
              {fa(percent)}٪
            </strong>
          </div>
        </div>
      </Card>
    </>
  );
}
export default function Overview() {
  const report = useReport("admin");
  const { list } = useClubs("admin");
  const bookings = mapBookings(report.data ?? []);

  const [days, setDays] = useState(30);
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [club, setClub] = useState("");
  function chooseCity(value: string) {
    setCity(value);
    setClub("");
  }
  function chooseProvince(value: string) {
    setProvince(value);
    chooseCity("");
  }
  const period = bookings.filter((r) => r.day < days);
  const local = period.filter((r) => !province || r.province === province);
  const nearby = local.filter((r) => !city || r.city === city);
  const rows = nearby.filter((r) => !club || r.club === club);
  const previous = bookings.filter(
    (r) =>
      r.day >= days &&
      r.day < days * 2 &&
      (!province || province === r.province) &&
      (!city || city === r.city) &&
      (!club || club === r.club),
  );
  if (report.isError) return <p>گزارش رزروها در دسترس نیست.</p>;
  if (report.isPending) return <p>در حال دریافت گزارش…</p>;
  return (
    <section className="space-y-5">
      {list.data && (
        <DailyCapacity clubs={list.data} href="/admin/businesses/bookings" />
      )}
      {list.data && <Stats clubs={list.data} />}
      <div className="flex flex-wrap items-center gap-3">
        <span className="me-auto text-sm">گزارش رزروها • به وقت تهران</span>
        <select
          className={selectStyle}
          aria-label="بازه زمانی"
          value={days}
          onChange={(e) => {
            setDays(+e.target.value);
            chooseProvince("");
          }}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              {fa(n)} روز
            </option>
          ))}
        </select>
        {(
          [
            [
              "همه استان‌ها",
              province,
              chooseProvince,
              regions.map((r) => r.name),
            ],
            [
              "همه شهرها",
              city,
              chooseCity,
              rank(local, "city").map(([s]) => s),
            ],
            [
              "همه باشگاه‌ها",
              club,
              setClub,
              rank(nearby, "club").map(([s]) => s),
            ],
          ] as const
        ).map(([label, value, change, options]) => (
          <select
            key={label}
            className={selectStyle}
            aria-label={label}
            value={value}
            onChange={(e) => change(e.target.value)}
          >
            <option value="">{label}</option>
            {options
              .sort((a, b) => a.localeCompare(b, "fa"))
              .map((s) => (
                <option key={s}>{s}</option>
              ))}
          </select>
        ))}
      </div>
      <div className="grid xl:grid-cols-[2fr_1fr] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <Trend
            rows={rows.filter((r) => !r.cancelled)}
            previous={previous.filter((r) => !r.cancelled)}
            days={days}
          />
          <Geography
            rows={period}
            province={province}
            choose={chooseProvince}
            chooseCity={chooseCity}
          />
        </div>
        <div className="space-y-5 min-w-0">
          <Sales rows={rows} target={rows.length} />
          <Leaders rows={rows} choose={setClub} />
          <Card>
            <h5>ارزش رزروهای لغو نشده</h5>
            <h4 className="mt-5">{fa(revenue(rows))} تومان</h4>
            <p className="mt-2">مبلغ رزروها پیش از تسویه</p>
          </Card>
        </div>
      </div>
      <Bookings key={[days, province, city, club].join()} rows={rows} />
    </section>
  );
}
