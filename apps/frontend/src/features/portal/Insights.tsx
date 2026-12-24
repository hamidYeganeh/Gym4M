"use client";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { useState } from "react";
import {
  TbStack,
  TbCircleCheck,
  TbCalendarEvent,
  TbActivity,
} from "@repo/icons";
import { today } from "../engagement/labels";
import { TrendChart, Distribution, colors } from "./Charts";
const icons = [TbStack, TbCircleCheck, TbCalendarEvent, TbActivity];
const fa = (n: number) => n.toLocaleString("fa-IR");
export function Metrics({ items }: { items: [string, number | string][] }) {
  return (
    <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
      {items.map(([label, value], i) => {
        const Icon = icons[i % 4];
        return (
          <div key={label} className="portal-metric">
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

  const end = Date.parse(today()) + (future ? (range - 1) * 86400000 : 0);
  const values = Array.from({ length: range }, (_, i) => {
    const d = new Date(end - (range - i - 1) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const day = points.filter((p) => p.day.slice(0, 10) === key);
    return {
      date: d,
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
  const previous = points.filter((p) => {
    const diff = (end - Date.parse(p.day.slice(0, 10))) / 86400000;
    return diff >= range && diff < range * 2;
  });

  const selected = values[future ? 0 : range - 1];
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
          <TrendChart
            days={values}
            series={series}
            chosen={compare ? chosen : undefined}
          />
        ) : (
          <div className="h-44 grid place-items-center text-sm">
            در این بازه فعالیتی ثبت نشده است
          </div>
        )}
      </Card>
      <Card>
        <h5>{groupTitle}</h5>
        <Distribution groups={groups} />
        <div className="grid grid-cols-2 gap-2 text-xs">
          {groups.map(([key, n], i) => (
            <span key={key}>
              <span style={{ color: colors[i % colors.length] }}>● </span>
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
