"use client";
import { useState } from "react";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import KitSelect from "@/components/shared/KitSelect";
import { useGeography } from "@repo/api/operations/operations.hooks";
import ProvinceChart from "./ProvinceChart";
import { ShareBar } from "@/features/portal/Charts";
import { fa } from "./sample";
const labels = { clubs: "باشگاه", coaches: "مربی" };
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
  const [metric, set] = useState<keyof typeof labels>("clubs");
  const [focus, hover] = useState("");
  const [all, expand] = useState(false);

  const query = useGeography(days ?? 30);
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

  const selected = focus || province || list[0]?.[0] || "";
  const count = (n: string) => counts.get(clean(n)) ?? 0;
  return (
    <Card>
      <div className="flex items-center flex-wrap gap-3">
        <h5 className="grow">
          {province ? "شهرهای برتر " + province : "استان‌های برتر ایران"}
        </h5>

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

      {query.isError ? (
        <p role="alert">گزارش موقعیت‌ها در دسترس نیست</p>
      ) : query.isPending ? (
        <div className="h-72 animate-pulse bg-gray-400/10 rounded-xl" />
      ) : (
        <div className="grid md:grid-cols-2 items-center gap-6 mt-4">
          <div>
            <ProvinceChart
              count={count}
              selected={selected}
              metric={labels[metric]}
              hover={hover}
              choose={(name) => {
                if (choose)
                  choose(
                    clean(name) === clean(province)
                      ? ""
                      : (rows.find((r) => clean(r.province) === clean(name))
                          ?.province ?? name),
                  );
                else hover(name);
              }}
            />
            <div className="text-center text-sm h-6">
              {selected && (
                <b>
                  {selected} · {fa(count(selected))} {labels[metric]}
                </b>
              )}
            </div>
          </div>
          <div className="space-y-4 max-h-96 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1">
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
                  <ShareBar ratio={n / total} />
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
