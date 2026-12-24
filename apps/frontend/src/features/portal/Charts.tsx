"use client";
import { useReducedMotion } from "motion/react";
import { useId } from "react";
import { Background } from "@/components/charts/background";
import { curveLinear } from "d3-shape";
import { LineChart, Line } from "@/components/charts/line-chart";
import { Grid } from "@/components/charts/grid";
import { XAxis } from "@/components/charts/x-axis";
import { ChartTooltip } from "@/components/charts/tooltip";
import { BarChart } from "@/components/charts/bar-chart";
import { Bar } from "@/components/charts/bar";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { PieChart } from "@/components/charts/pie-chart";
import { PieSlice } from "@/components/charts/pie-slice";
import { PieCenter } from "@/components/charts/pie-center";
import { RingChart } from "@/components/charts/ring-chart";
import { Ring } from "@/components/charts/ring";
import { BarSparkline } from "@/components/charts/sparkline";

export const colors = Array.from(
  { length: 5 },
  (_, i) => "var(--chart-" + (i + 1) + ")",
);
const fa = (value: number) =>
  value.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
type Day = { date: Date; label: string; values: number[] };
export function TrendChart({
  days,
  series,
  chosen,
  height = 190,
  forecastDays = 0,
}: {
  days: Day[];
  forecastDays?: number;
  series: string[];
  chosen?: number;
  height?: number;
}) {
  const reduced = useReducedMotion();
  const visible = series
    .map((label, i) => ({ label, i }))
    .filter(({ i }) => chosen === undefined || chosen === i);
  const data = days.map(({ date, label, values }) => ({
    date,
    label,
    ...Object.fromEntries(values.map((value, i) => ["value" + i, value])),
  }));
  return (
    <div dir="ltr" role="img" aria-label={series.join("، ")}>
      <LineChart
        data={data}
        style={{ height }}
        aspectRatio=""
        margin={{ top: 12, bottom: 32, left: 22, right: 22 }}
        yScaleDomainMax={Math.max(
          1,
          ...days.flatMap((d) => visible.map(({ i }) => d.values[i] ?? 0)),
        )}
        animationDuration={reduced ? 0 : 650}
      >
        <Background opacity={0.45} />
        <Grid horizontal numTicksRows={4} />
        {visible.map(({ i }) => (
          <Line
            key={i}
            dataKey={"value" + i}
            stroke={colors[i]}
            strokeWidth={2.5}
            curve={curveLinear}
            dashFromIndex={
              forecastDays ? days.length - forecastDays - 1 : undefined
            }
            fadeEdges={false}
            animate={!reduced}
          />
        ))}
        <XAxis
          labels={days.map((d) => d.label)}
          numTicks={days.length > 10 ? 5 : 3}
        />
        <ChartTooltip
          showDatePill={false}
          content={({ point }) => (
            <div dir="rtl" className="space-y-2 p-3 text-sm">
              <b>{String(point.label)}</b>
              {visible.map(({ label, i }) => (
                <div key={i} className="flex items-center gap-3">
                  <span style={{ color: colors[i] }}>●</span>
                  {label}
                  <b>{fa(Number(point["value" + i]))}</b>
                </div>
              ))}
            </div>
          )}
        />
      </LineChart>
    </div>
  );
}
export function Distribution({ groups }: { groups: [string, number][] }) {
  const reduced = useReducedMotion();
  const data = groups
    .map(([label, value], i) => ({
      label,
      value,
      color: colors[i % colors.length],
    }))
    .filter((g) => g.value > 0);
  return (
    <div className="mx-auto my-4 size-36">
      {data.length ? (
        <PieChart
          data={data}
          size={144}
          innerRadius={45}
          hoverOffset={4}
          padAngle={data.length > 1 ? 0.025 : 0}
        >
          {data.map((d, i) => (
            <PieSlice
              key={d.label}
              index={i}
              color={d.color}
              animate={!reduced}
            />
          ))}
          <PieCenter>
            {({ value }) => <b className="text-xl">{fa(value)}</b>}
          </PieCenter>
        </PieChart>
      ) : (
        <div className="grid h-full place-items-center text-xl">۰</div>
      )}
    </div>
  );
}
export function ProgressRing({
  value,
  label,
  size = 80,
}: {
  value: number;
  label: string;
  size?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <RingChart
        data={[
          {
            label,
            value: Math.max(0, Math.min(value, 100)),
            maxValue: 100,
            color: colors[0],
          },
        ]}
        size={size}
        strokeWidth={5}
        padding={2}
      >
        <Ring index={0} animate={!reduced} />
      </RingChart>
      <strong className="absolute inset-0 grid place-items-center text-sm pointer-events-none">
        {label}
      </strong>
    </div>
  );
}
export function DailyBars({
  data,
  series,
  height = 240,
  percent = false,
}: {
  data: { label: string; value: number }[];
  series: string;
  height?: number;
  percent?: boolean;
}) {
  const reduced = useReducedMotion();
  const hatch = useId();
  return (
    <div dir="ltr" className="w-full min-w-0" style={{ height }}>
      <BarChart
        className="h-full"
        data={data}
        xDataKey="label"
        aspectRatio=""
        margin={{ left: 12, right: 12, top: 8, bottom: 28 }}
        valueDomain={[
          0,
          percent ? 100 : Math.max(1, ...data.map((x) => x.value)),
        ]}
        animationDuration={reduced ? 0 : 600}
      >
        <defs>
          <pattern
            id={hatch}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path
              d="M0 0V6"
              stroke="var(--chart-background, var(--background))"
              strokeWidth="2"
              opacity=".55"
            />
          </pattern>
        </defs>
        <Background opacity={0.42} />
        <Grid horizontal numTicksRows={3} />
        <Bar
          dataKey="value"
          fill={colors[0]}
          lineCap={7}
          pattern={"url(#" + hatch + ")"}
          animate={!reduced}
        />
        <BarXAxis numTicks={Math.min(5, data.length)} />
        <ChartTooltip
          showDatePill={false}
          content={({ point }) => (
            <div dir="rtl" className="p-3 text-sm">
              {String(point.label)} · {series} {fa(Number(point.value))}
              {percent ? "٪" : ""}
            </div>
          )}
        />
      </BarChart>
    </div>
  );
}
export function ShareBar({ ratio }: { ratio: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="grow min-w-0" dir="rtl">
      <div className="h-2 rounded-full bg-gray-400/15 overflow-hidden">
        <div style={{ width: Math.max(0, Math.min(ratio, 1)) * 100 + "%" }}>
          <BarSparkline
            data={[{ value: 1 }]}
            dataKey="value"
            height={8}
            barGap={0}
            yDomain={[0, 1]}
            color={colors[0]}
            animate={!reduced}
            interactive={false}
          />
        </div>
      </div>
    </div>
  );
}
