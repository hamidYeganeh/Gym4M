"use client";
// Adapted from Watermelon UI, widgets 6 and 9 (MIT).
// https://ui.watermelon.sh/blocks/widget
import { DailyBars } from "@/features/portal/Charts";
import { BarSparkline } from "@/components/charts/sparkline";
import { useReducedMotion } from "motion/react";
import type { Detail } from "@repo/api/businesses/businesses.dto";
import Card from "@repo/ui/kit/Card";

export function ProgressTrackerWidget({ ratio }: { ratio: number }) {
  const reduced = useReducedMotion();
  const filled = Math.round(ratio * 32);
  return (
    <div aria-hidden className="mt-5 relative" dir="ltr">
      <BarSparkline
        data={Array.from({ length: 32 }, () => ({ value: 1 }))}
        dataKey="value"
        height={28}
        barGap={3}
        barRadius={2}
        color="var(--chart-grid)"
        animate={false}
        interactive={false}
      />
      <div
        className="absolute inset-0"
        style={{
          clipPath: "inset(0 " + (100 - (100 * filled) / 32) + "% 0 0)",
        }}
      >
        <BarSparkline
          data={Array.from({ length: 32 }, () => ({ value: 1 }))}
          dataKey="value"
          height={28}
          barGap={3}
          barRadius={2}
          color="var(--chart-1)"
          animate={!reduced}
          interactive={false}
        />
      </div>
    </div>
  );
}
export function EngagementsWidget({ club }: { club: Detail }) {
  const day = (time: string) =>
    new Date(time).toLocaleDateString("sv-SE", { timeZone: "Asia/Tehran" });
  const slots = club.slots
    .filter((s) => !s.cancelled && day(s.starts) === day(club.asOf))
    .reverse();
  if (!slots.length) return null;
  const total = slots.reduce((count, s) => count + s.capacity, 0);
  const used = slots.reduce((count, s) => count + s.booked, 0);
  return (
    <Card>
      <div className="flex flex-wrap gap-5 items-center">
        <div>
          <h5>اشغال سانس‌های امروز</h5>
          <h2 className="my-2">
            {(used / total).toLocaleString("fa-IR", { style: "percent" })}
          </h2>
          <p>
            {used.toLocaleString("fa-IR")} رزرو از{" "}
            {total.toLocaleString("fa-IR")} ظرفیت
          </p>
        </div>
        <div className="grow min-w-0">
          <DailyBars
            height={150}
            percent
            series="اشغال"
            data={slots.map((s) => ({
              label: new Date(s.starts).toLocaleTimeString("fa-IR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Asia/Tehran",
              }),
              value: s.capacity ? (100 * s.booked) / s.capacity : 0,
            }))}
          />
        </div>
      </div>
    </Card>
  );
}
