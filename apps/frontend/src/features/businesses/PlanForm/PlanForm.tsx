import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePlan } from "@repo/api/businesses/businesses.hooks";
import type {
  Detail,
  Portal,
  Timing,
} from "@repo/api/businesses/businesses.dto";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import { days, date } from "../labels";
import { schema } from "./PlanForm.schema";
import type { Fields } from "./PlanForm.types";
import { defaults, payload, shift } from "./PlanForm.mappers";
export default function PlanForm({
  portal,
  club,
  day,
  preview,
  done,
}: {
  portal: Portal;
  club: Detail;
  day: string;
  preview: (items: Timing[]) => void;
  done: (count: number) => void;
}) {
  const plan = usePlan(portal, club.id);
  const [exception, pick] = useState("");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: defaults(club, day),
  });
  function clear() {
    if (plan.data || plan.error) {
      plan.reset();
      preview([]);
    }
  }
  const result = plan.data;
  return (
    <form
      className="space-y-5"
      onChange={clear}
      onSubmit={handleSubmit((v) =>
        plan.mutate(payload(v), { onSuccess: (r) => preview(r.items) }),
      )}
    >
      <fieldset className="space-y-5" disabled={plan.isPending}>
        <div className="flex gap-2 flex-wrap items-center">
          <h5 className="me-auto">برنامه‌ریزی گروهی</h5>
          {[7, 14, 30].map((n) => (
            <Button
              type="button"
              size="sm"
              key={n}
              onClick={() => {
                const from = getValues("from");
                if (from) {
                  clear();
                  setValue("to", shift(from, n - 1));
                }
              }}
            >
              {n.toLocaleString("fa-IR")} روز
            </Button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label>
            از تاریخ
            <Input type="date" {...register("from")} />
          </label>
          <label>
            تا پایان روز
            <Input type="date" {...register("to")} />
          </label>
        </div>
        <Controller
          control={control}
          name="weekdays"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {days.map((name, i) => {
                const h = club.profile.hours[i]!;
                return (
                  <button
                    type="button"
                    key={name}
                    disabled={h.closed}
                    aria-pressed={field.value.includes(i)}
                    onClick={() => {
                      clear();
                      field.onChange(
                        field.value.includes(i)
                          ? field.value.filter((n) => n !== i)
                          : [...field.value, i],
                      );
                    }}
                    className="rounded-xl border px-3 py-2 grow cursor-pointer aria-pressed:border-emerald-500 aria-pressed:bg-emerald-500/10 disabled:opacity-50"
                  >
                    {name}
                    <small className="block mt-1" dir="ltr">
                      {h.closed ? "تعطیل" : h.open + " – " + h.close}
                    </small>
                  </button>
                );
              })}
            </div>
          )}
        />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {(["duration", "gap", "capacity", "price"] as const).map((k, i) => (
            <label key={k}>
              {
                [
                  "مدت (دقیقه)",
                  "فاصله (دقیقه)",
                  "ظرفیت هر سانس",
                  "قیمت (تومان)",
                ][i]
              }
              <Input
                type="number"
                min={i === 0 ? 15 : i === 2 ? 1 : 0}
                {...register(k)}
              />
            </label>
          ))}
        </div>
        <details className="border rounded-xl p-4">
          <summary className="cursor-pointer font-bold">
            محدوده ساعت، قیمت اوج و تعطیلات
          </summary>
          <div className="grid sm:grid-cols-2 gap-3 my-4">
            {(["start", "end", "peakStart", "peakEnd"] as const).map((k, i) => (
              <label key={k}>
                {["شروع دلخواه", "پایان دلخواه", "شروع اوج", "پایان اوج"][i]}
                <Input type="time" {...register(k)} />
              </label>
            ))}
            <label>
              قیمت سانس‌های شروع‌شده در اوج (تومان)
              <Input
                type="number"
                placeholder="همان قیمت پایه"
                {...register("peakPrice")}
              />
            </label>
            <label>
              روز استثنا
              <Input
                type="date"
                value={exception}
                onChange={(e) => pick(e.target.value)}
              />
            </label>
          </div>
          <Controller
            name="exclude"
            control={control}
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={!exception}
                  onClick={() => {
                    clear();
                    field.onChange([...new Set([...field.value, exception])]);
                    pick("");
                  }}
                >
                  افزودن تعطیلی
                </Button>
                {field.value.map((v) => (
                  <Button
                    type="button"
                    key={v}
                    onClick={() => {
                      clear();
                      field.onChange(field.value.filter((d) => d !== v));
                    }}
                  >
                    {v} ×
                  </Button>
                ))}
              </div>
            )}
          />
        </details>
        <p className="text-sm">
          فقط سانس کامل در ساعات کاری ثبت می‌شود. تعطیلی‌ها و تداخل با سانس‌های
          فعلی کنار گذاشته می‌شوند. ساعت‌ها به وقت تهران است.
        </p>
        {Object.keys(errors).length > 0 && (
          <p role="alert" className="text-red-500">
            روزهای کاری، بازه حداکثر ۹۳ روز، ساعت، مدت، ظرفیت و قیمت را بررسی
            کنید.
          </p>
        )}
        {plan.isError && (
          <p role="alert">
            برنامه تغییر کرده یا معتبر نیست. دوباره پیش‌نمایش بگیرید.
          </p>
        )}
        {result && (
          <div className="bg-sky-500/10 p-4 rounded-xl space-y-2">
            <h6>{result.items.length.toLocaleString("fa-IR")} سانس قابل ثبت</h6>
            <p>
              {result.closed} روز تعطیل • {result.conflicts} تداخل •{" "}
              {result.past} زمان گذشته
            </p>
            <div className="max-h-40 overflow-y-auto">
              {result.items.map((t) => (
                <div
                  key={t.starts}
                  className="flex justify-between py-1 gap-2 text-xs"
                >
                  <span>
                    {date(t.starts)} تا {date(t.ends)}
                  </span>
                  <strong>{t.price.toLocaleString("fa-IR")} تومان</strong>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-3 flex-wrap">
          <Button type="submit" loading={plan.isPending}>
            پیش‌نمایش سانس‌ها
          </Button>
          {!!result?.items.length && (
            <Button
              type="button"
              variant="solid"
              disabled={plan.isPending}
              onClick={() =>
                plan.mutate(
                  { ...payload(getValues()), confirm: result.digest },
                  {
                    onSuccess: (r) => done(r.items.length),
                    onError: () => preview([]),
                  },
                )
              }
            >
              ثبت {result.items.length.toLocaleString("fa-IR")} سانس
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
