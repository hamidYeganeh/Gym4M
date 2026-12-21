"use client";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { useState } from "react";
import {
  TbStack,
  TbCircleCheck,
  TbCalendarEvent,
  TbActivity,
} from "react-icons/tb";
import { today } from "../engagement/labels";
const colors = [
  "var(--primary)",
  "var(--info)",
  "var(--warning)",
  "var(--primary-mild)",
  "var(--error)",
  "var(--success)",
  "var(--gray-400)",
];
const icons = [TbStack, TbCircleCheck, TbCalendarEvent, TbActivity];
const fa = (n: number) => n.toLocaleString("fa-IR");
export function Metrics({ items }: { items: [string, number | string][] }) {
  return (
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
      {items.map(([label, value], i) => {
        const Icon = icons[i % 4];
        return (
          <div
            key={label}
            className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-gray-900 dark:text-gray-100"
            style={{
              background: [
                "var(--info-subtle)",
                "var(--success-subtle)",
                "var(--warning-subtle)",
                "var(--primary-subtle)",
              ][i % 4],
            }}
          >
            <div>
              <div className="text-sm font-medium">{label}</div>
              <div className="font-bold text-2xl mt-2">
                {value.toLocaleString("fa-IR")}
              </div>
            </div>
            <span className="rounded-full bg-gray-950 text-white p-2.5">
              <Icon size={20} />
            </span>
          </div>
        );
      })}
    </div>
  );
}
export type Point = { day: string; a: number; b?: number };
export function Insights({
  title,
  series,
  points,
  groups,
  groupTitle,
  future = false,
  compare = false,
}: {
  title: string;
  series: string[];
  points: Point[];
  groups: [string, number][];
  groupTitle: string;
  future?: boolean;
  compare?: boolean;
}) {
  const [range, set] = useState(7);
  const [index, pick] = useState<number>();
  const end = Date.parse(today()) + (future ? (range - 1) * 86400000 : 0);
  const values = Array.from({ length: range }, (_, i) => {
    const d = new Date(end - (range - i - 1) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const day = points.filter((p) => p.day.slice(0, 10) === key);
    return {
      label: d.toLocaleDateString("fa-IR", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      values: [
        day.reduce((n, x) => n + x.a, 0),
        day.reduce((n, x) => n + (x.b ?? 0), 0),
      ],
    };
  });
  const [chosen, select] = useState(0);
  const max = Math.max(
    1,
    ...values.flatMap((d) => (compare ? [d.values[chosen]] : d.values)),
  );
  const previous = points.filter((p) => {
    const diff = (end - Date.parse(p.day.slice(0, 10))) / 86400000;
    return diff >= range && diff < range * 2;
  });

  const total = groups.reduce((n, g) => n + g[1], 0);
  const x = (i: number) => 24 + (i * 552) / (range - 1),
    y = (n: number) => 166 - (144 * n) / max;
  const selected =
    values[index ?? (future ? 0 : range - 1)] ?? values[range - 1];
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
      <Card className="min-w-0">
        <div className="flex flex-wrap gap-2 items-center">
          <h5 className="grow">{title}</h5>
          {[7, 30].map((n) => (
            <Button
              size="xs"
              key={n}
              variant={range === n ? "solid" : "plain"}
              onClick={() => {
                pick(undefined);
                set(n);
              }}
            >
              {fa(n)} روز
            </Button>
          ))}
        </div>
        {compare && (
          <div className="grid grid-cols-2 gap-2 mt-4 bg-gray-400/10 rounded-2xl p-2">
            {series.map((label, j) => {
              const total = values.reduce((n, d) => n + d.values[j], 0);
              const before = previous.reduce(
                (n, p) => n + (j ? (p.b ?? 0) : p.a),
                0,
              );
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={chosen === j}
                  className="text-start p-3 rounded-xl aria-pressed:bg-white dark:aria-pressed:bg-gray-700 aria-pressed:shadow-sm"
                  onClick={() => select(j)}
                >
                  <span
                    className="inline-block size-3 rounded-full me-2"
                    style={{ background: colors[j] }}
                  />
                  {label}
                  <strong className="block my-1 heading-text text-2xl">
                    {fa(total)}
                  </strong>
                  <small
                    className={
                      total >= before
                        ? "text-success dark:text-success"
                        : "text-error"
                    }
                  >
                    {before
                      ? ((total - before) / before).toLocaleString("fa-IR", {
                          style: "percent",
                          signDisplay: "exceptZero",
                          maximumFractionDigits: 1,
                        })
                      : "—"}
                  </small>{" "}
                  <small>دوره قبل · {fa(before)}</small>
                </button>
              );
            })}
          </div>
        )}
        <div className="flex gap-4 flex-wrap py-4 text-sm">
          <b>{selected.label}</b>
          {series.map((s, i) => (
            <span key={s}>
              <span style={{ color: colors[i] }}>● </span>
              {s} <b>{fa(selected.values[i])}</b>
            </span>
          ))}
        </div>
        {values.some((d) =>
          compare ? d.values[chosen] > 0 : d.values.some(Boolean),
        ) ? (
          <div dir="ltr">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-44"
              preserveAspectRatio="none"
              aria-label={title}
              onPointerLeave={() => pick(undefined)}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  d={"M0 " + (22 + 36 * i) + "h600"}
                  stroke="currentColor"
                  opacity=".14"
                />
              ))}
              {!compare &&
                values.map((d, i) => (
                  <rect
                    key={i}
                    x={x(i) - 100 / range}
                    width={200 / range}
                    y={y(d.values[0])}
                    height={166 - y(d.values[0])}
                    rx="4"
                    fill="var(--primary)"
                    opacity=".36"
                  />
                ))}
              {series.map(
                (s, j) =>
                  (!compare || j === chosen) && (
                    <g key={s} stroke={colors[j]} fill="none" strokeWidth="2.5">
                      <polyline
                        points={values
                          .map((d, i) => x(i) + "," + y(d.values[j]))
                          .join(" ")}
                      />
                      {values.map((d, i) => (
                        <circle
                          key={i}
                          cx={x(i)}
                          cy={y(d.values[j])}
                          r={index === i ? 5 : 2.5}
                          fill="white"
                        />
                      ))}
                    </g>
                  ),
              )}
              {values.map((d, i) => (
                <rect
                  key={i}
                  x={x(i) - 276 / (range - 1)}
                  width={552 / (range - 1)}
                  height="180"
                  fill="transparent"
                  onPointerEnter={() => pick(i)}
                  onClick={() => pick(i)}
                >
                  <title>
                    {d.label +
                      " · " +
                      series
                        .map((s, j) => s + " " + fa(d.values[j]))
                        .join(" · ")}
                  </title>
                </rect>
              ))}
            </svg>
            <div className="flex justify-between text-xs">
              {values
                .filter(
                  (_, i) =>
                    i === 0 || i === range - 1 || i === Math.floor(range / 2),
                )
                .map((v) => (
                  <span key={v.label}>{v.label}</span>
                ))}
            </div>
          </div>
        ) : (
          <div className="h-44 grid place-items-center text-sm">
            در این بازه فعالیتی ثبت نشده است
          </div>
        )}
      </Card>
      <Card>
        <h5>{groupTitle}</h5>
        <div className="mx-auto my-4 size-32 relative">
          <svg viewBox="0 0 42 42" className="-rotate-90">
            <circle
              cx="21"
              cy="21"
              r="17"
              stroke="currentColor"
              opacity=".1"
              strokeWidth="5"
              fill="none"
            />
            {total > 0 &&
              groups.map(([label, n], i) => (
                <circle
                  key={label}
                  cx="21"
                  cy="21"
                  r="17"
                  fill="none"
                  stroke={colors[i % 7]}
                  strokeWidth="5"
                  pathLength="100"
                  strokeDasharray={(100 * n) / total + " 100"}
                  strokeDashoffset={
                    (-100 * groups.slice(0, i).reduce((a, v) => a + v[1], 0)) /
                    total
                  }
                />
              ))}
          </svg>
          <b className="absolute inset-0 grid place-items-center text-2xl">
            {fa(total)}
          </b>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {groups.map(([key, n], i) => (
            <span key={key}>
              <span style={{ color: colors[i % 7] }}>● </span>
              {key} <b>{fa(n)}</b>
            </span>
          ))}
        </div>
      </Card>
    </section>
  );
}
export function localDay(v: string) {
  return new Date(v).toLocaleDateString("sv-SE", { timeZone: "Asia/Tehran" });
}
