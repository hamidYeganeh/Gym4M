"use client";
import { useId, useState } from "react";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import KitSelect from "@/components/shared/KitSelect";
import { useGeography } from "@repo/api/operations/operations.hooks";
import { regions, fa } from "./sample";
const labels = { bookings: "رزرو", clubs: "باشگاه", coaches: "مربی" };
const clean = (v: string) =>
  v
    .replace(/[\s‌]/g, "")
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replaceAll("آ", "ا");
export default function Geography({
  province = "",
  choose,
  chooseCity,
  days,
}: {
  province?: string;
  choose?: (s: string) => void;
  chooseCity?: (s: string) => void;
  days?: number;
}) {
  const [range, setRange] = useState(30);
  const [metric, set] = useState<keyof typeof labels>("bookings");
  const [focus, hover] = useState("");
  const [all, expand] = useState(false);
  const id = useId();
  const query = useGeography(days ?? range);
  const rows = query.data ?? [];
  const counts = new Map<string, number>();
  const ranked = new Map<string, number>();
  for (const r of rows) {
    if (r.city === null)
      counts.set(
        clean(r.province),
        (counts.get(clean(r.province)) ?? 0) + r[metric],
      );
    if (
      province
        ? r.city !== null && clean(r.province) === clean(province)
        : r.city === null
    ) {
      const key = province ? r.city! : r.province;
      ranked.set(key, (ranked.get(key) ?? 0) + r[metric]);
    }
  }
  const total = Array.from(ranked.values()).reduce((a, b) => a + b, 0);
  const list = Array.from(ranked)
    .filter((x) => x[1])
    .sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...counts.values());
  const selected = focus || province || list[0]?.[0] || "";
  const count = (n: string) => counts.get(clean(n)) ?? 0;
  return (
    <Card>
      <div className="flex items-center flex-wrap gap-3">
        <h5 className="grow">
          {province ? "شهرهای برتر " + province : "استان‌های برتر ایران"}
        </h5>
        {!days && metric === "bookings" && (
          <KitSelect
            aria-label="بازه رزرو"
            value={range}
            onChange={(e) => setRange(+e.target.value)}
          >
            {[7, 14, 30].map((n) => (
              <option key={n} value={n}>
                {fa(n)} روز
              </option>
            ))}
          </KitSelect>
        )}
        <KitSelect
          aria-label="معیار رتبه‌بندی"
          value={metric}
          onChange={(e) => set(e.target.value as keyof typeof labels)}
        >
          {Object.entries(labels).map(([v, s]) => (
            <option key={v} value={v}>
              {s}
            </option>
          ))}
        </KitSelect>
        {province && choose && (
          <Button size="xs" onClick={() => choose("")}>
            کل ایران
          </Button>
        )}
      </div>
      <p className="text-xs mt-2">
        {metric === "bookings"
          ? "رزروهای لغو نشده در " + fa(days ?? range) + " روز اخیر"
          : metric === "clubs"
            ? "باشگاه‌های ثبت‌شده به جز زباله‌دان"
            : "مربیان یکتا در هر محدوده · سهم از مجموع شمارش محدوده‌ها"}
      </p>
      {query.isError ? (
        <p role="alert">گزارش موقعیت‌ها در دسترس نیست</p>
      ) : query.isPending ? (
        <div className="h-72 animate-pulse bg-gray-400/10 rounded-xl" />
      ) : (
        <div className="grid md:grid-cols-2 items-center gap-6 mt-4">
          <div>
            <svg
              viewBox="0 0 505 460"
              className="w-full max-h-80"
              aria-label="نقشه نقطه‌ای استان‌های ایران"
              onPointerLeave={() => hover("")}
            >
              <defs>
                {["var(--gray-400)", "var(--primary-mild)", "var(--primary-deep)"].map((color, i) => (
                  <pattern
                    id={id + i}
                    key={i}
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle
                      cx="3"
                      cy="3"
                      r={i === 2 ? 2.45 : 1.75}
                      fill={color}
                    />
                  </pattern>
                ))}
              </defs>
              {regions.map(({ name, path }) => {
                const n = count(name),
                  active = clean(selected) === clean(name);
                const toggle = () => {
                  if (choose)
                    choose(
                      clean(name) === clean(province)
                        ? ""
                        : (rows.find((r) => clean(r.province) === clean(name))
                            ?.province ?? name),
                    );
                  else hover(name);
                };
                return (
                  <g
                    key={name}
                    onPointerEnter={() => hover(name)}
                    onFocus={() => hover(name)}
                    tabIndex={0}
                    role="button"
                    aria-label={name + " " + fa(n)}
                    onClick={toggle}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") toggle();
                    }}
                    className="cursor-pointer"
                  >
                    <title>{name + " · " + fa(n) + " " + labels[metric]}</title>
                    <path
                      d={path}
                      fill="var(--primary)"
                      opacity={active ? 0.23 : (0.12 * n) / max}
                    />
                    <path
                      d={path}
                      fill={"url(#" + id + (active ? 2 : n ? 1 : 0) + ")"}
                      stroke={active ? "var(--primary)" : "var(--gray-500)"}
                      strokeWidth={active ? 2 : 1.1}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="text-center text-sm h-6">
              {selected && (
                <b>
                  {selected} · {fa(count(selected))} {labels[metric]}
                </b>
              )}
            </div>
          </div>
          <div className="space-y-4 max-h-96 overflow-auto px-1">
            {!total && <p>داده‌ای برای این معیار ثبت نشده است.</p>}
            {list.slice(0, all ? undefined : 5).map(([name, n], i) => (
              <button
                type="button"
                key={name}
                disabled={!choose}
                className="block text-start w-full"
                onPointerEnter={() => !province && hover(name)}
                onPointerLeave={() => hover("")}
                onClick={() => (province ? chooseCity?.(name) : choose?.(name))}
              >
                <span className="flex gap-2 items-center">
                  <span className="rounded-full size-7 grid place-items-center bg-primary/10 text-primary">
                    {fa(i + 1)}
                  </span>
                  <b className="grow">{name}</b>
                  {fa(n)}
                </span>
                <span className="flex items-center gap-3 mt-1 text-xs">
                  <span className="h-2 grow rounded-full bg-gray-400/15">
                    <span
                      className="block h-full bg-primary rounded-full"
                      style={{ width: (100 * n) / total + "%" }}
                    />
                  </span>
                  {fa((100 * n) / total)}٪
                </span>
              </button>
            ))}
            {list.length > 5 && (
              <Button size="xs" onClick={() => expand(!all)}>
                {all ? "کمتر" : "نمایش همه"}
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
