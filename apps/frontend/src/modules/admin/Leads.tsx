"use client";
import Records from "@/components/shared/Records";
import { useState } from "react";
import DatePicker from "react-multi-date-picker";
import arabic from "react-date-object/calendars/arabic";
import arabicFa from "react-date-object/locales/arabic_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorianEn from "react-date-object/locales/gregorian_en";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useLeads } from "@repo/api/engagement/engagement.hooks";
import type { Lead } from "@repo/api/engagement/engagement.dto";
import Button from "@repo/ui/kit/Button";
import Card from "@repo/ui/kit/Card";
import Drawer from "@repo/ui/kit/Drawer";
import Input from "@repo/ui/kit/Input";
import { Insights, localDay, Metrics } from "@/features/portal/Insights";
import { today, day } from "@/features/engagement/labels";
import KitSelect from "@/components/shared/KitSelect";
import { usePagedList, useRouteValue } from "@/features/portal/ListTools";
const stages: Record<string, string> = {
  new: "سرنخ جدید",
  contact: "تماس اولیه",
  negotiating: "مذاکره",
  signed: "عقد قرارداد",
  lost: "از دست رفته",
};
const choices = Object.entries(stages).map(([v, t]) => (
  <option key={v} value={v}>
    {t}
  </option>
));
const schema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9۰-۹ -]{7,20}$/),
  stage: z.string(),
  next: z.string().max(250),
  due: z.string(),
  contract: z.string().max(2000),
  note: z.string().max(1000),
});
const empty = {
  name: "",
  phone: "",
  stage: "new",
  next: "",
  due: "",
  contract: "",
  note: "",
};
export default function Leads() {
  const { view, save } = useLeads(useSession("admin").data?.user.id ?? "");
  const [row, edit] = useState<Lead | null>();
  const [query, find] = useRouteValue<string>("lead", "");
  const [stage, filter] = useRouteValue<string>("stage", "");
  const { data, controls } = usePagedList(
    (view.data ?? []).filter(
      ({ details: d }) =>
        (!stage || d.stage === stage) &&
        (d.name + " " + d.phone + " " + d.contract).includes(query.trim()),
    ),
    (r) => r.details.name,
    "lead",
  );
  const {
    register,
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: empty });
  function open(r?: Lead) {
    reset(r ? { ...r.details, note: "" } : empty);
    save.reset();
    edit(r ?? null);
  }
  function close() {
    if (!save.isPending) edit(undefined);
  }
  const leads = view.data ?? [];
  const due = leads.filter(
    (r) => r.details.due && !["lost", "signed"].includes(r.details.stage),
  );
  const [offset, move] = useState(0);
  const [selected, pick] = useState(today);
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.parse(today()) + (i + offset) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const identity = row ? { id: row.id, version: row.version } : {};
  const alert = save.isError && (
    <p role="alert">
      ثبت نشد. اطلاعات و دسترسی را بررسی کنید و فهرست را تازه کنید.
    </p>
  );
  return (
    <main className="space-y-5">
      <header className="flex items-center justify-between">
        <h3>مدیریت سرنخ‌ها</h3>
        <Button variant="solid" onClick={() => open()}>
          + سرنخ جدید
        </Button>
      </header>
      {view.isSuccess && (
        <>
          <Metrics
            items={[
              ["کل سرنخ‌ها", leads.length],
              [
                "عقد قرارداد",
                leads.filter((r) => r.details.stage === "signed").length,
              ],
              [
                "پیگیری امروز",
                due.filter((r) => r.details.due === today()).length,
              ],
              [
                "پیگیری معوق",
                due.filter((r) => r.details.due < today()).length,
              ],
            ]}
          />
          <Insights
            compare
            title="فعالیت فروش"
            series={["ثبت و پیگیری", "عقد قرارداد"]}
            points={leads.flatMap((r) =>
              [
                ...r.history.slice().reverse(),
                { ...r.details, at: r.updated },
              ].map((h, i, list) => ({
                day: localDay(h.at),
                a: 1,
                b:
                  h.stage === "signed" && list[i - 1]?.stage !== "signed"
                    ? 1
                    : 0,
              })),
            )}
            groupTitle="مراحل فروش"
            groups={Object.entries(stages).map(([key, title]) => [
              title,
              leads.filter((r) => r.details.stage === key).length,
            ])}
          />
          <Card>
            <div className="flex items-center flex-wrap gap-2">
              <h5 className="grow">برنامه پیگیری · {day(selected)}</h5>
              {[-7, 0, 7].map((n) => (
                <Button
                  size="xs"
                  key={n}
                  onClick={() => {
                    const start = n ? offset + n : 0;
                    move(start);
                    pick(
                      new Date(Date.parse(today()) + start * 86400000)
                        .toISOString()
                        .slice(0, 10),
                    );
                  }}
                >
                  {n === 0 ? "امروز" : n < 0 ? "هفته قبل" : "هفته بعد"}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 my-4">
              {week.map((date) => (
                <button
                  key={date}
                  aria-pressed={selected === date}
                  className={
                    "rounded-xl py-3 text-xs " +
                    (selected === date
                      ? "bg-blue-500 text-white"
                      : "bg-slate-400/10")
                  }
                  onClick={() => pick(date)}
                >
                  <span className="hidden sm:block">
                    {new Date(date).toLocaleDateString("fa-IR", {
                      weekday: "long",
                    })}
                  </span>
                  <b className="block my-1 text-lg">
                    {new Date(date).toLocaleDateString("fa-IR", {
                      day: "numeric",
                    })}
                  </b>
                  {due
                    .filter((r) => r.details.due === date)
                    .length.toLocaleString("fa-IR")}
                </button>
              ))}
            </div>
            {due
              .filter((r) => r.details.due === selected)
              .map((r) => (
                <button
                  key={r.id}
                  className="block text-start border-t py-3 w-full"
                  onClick={() => open(r)}
                >
                  <b>{r.details.name}</b> · {r.details.next || "پیگیری"}
                </button>
              ))}
            {!due.some((r) => r.details.due === selected) && (
              <p>پیگیری برای این روز ثبت نشده است.</p>
            )}
          </Card>
        </>
      )}
      <Card>
        <div className="flex flex-wrap gap-3">
          <div className="grow">
            <Input
              placeholder="نام، تلفن یا قرارداد"
              value={query}
              onChange={(e) => find(e.target.value)}
            />
          </div>
          <KitSelect
            aria-label="مرحله"
            value={stage}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">همه مراحل</option>
            {choices}
          </KitSelect>
        </div>
        {controls}
        {view.isPending ? (
          "در حال دریافت…"
        ) : view.isError ? (
          "دریافت سرنخ‌ها ممکن نیست"
        ) : !data.length ? (
          "سرنخی پیدا نشد"
        ) : (
          <Records
            rows={data}
            fields={[
              [
                "نام",
                (r) => (
                  <button
                    className="font-bold text-primary"
                    onClick={() => open(r)}
                  >
                    {r.details.name}
                  </button>
                ),
              ],
              ["تلفن", (r) => <bdi dir="ltr">{r.details.phone}</bdi>],
              ["مرحله", (r) => stages[r.details.stage]],
              ["اقدام بعدی", (r) => r.details.next],
              [
                "تاریخ پیگیری",
                (r) =>
                  r.details.due
                    ? new Date(r.details.due).toLocaleDateString("fa-IR")
                    : "بدون تاریخ",
              ],
              [
                "",
                (r) => (
                  <Button size="sm" onClick={() => open(r)}>
                    ویرایش
                  </Button>
                ),
              ],
            ]}
          />
        )}
      </Card>
      <Drawer
        width="min(500px,100vw)"
        placement="left"
        isOpen={row !== undefined}
        onClose={close}
        title={row ? "ویرایش و پیگیری" : "سرنخ جدید"}
      >
        <form
          className="grid gap-4"
          onSubmit={handleSubmit((details) =>
            save.mutate(
              { ...identity, details },
              { onSuccess: () => edit(undefined) },
            ),
          )}
        >
          <label>
            نام شخص یا مجموعه
            <Input {...register("name")} />
          </label>
          <label>
            تلفن
            <Input dir="ltr" type="tel" {...register("phone")} />
          </label>
          <Controller
            control={control}
            name="stage"
            render={({ field }) => (
              <KitSelect
                aria-label="مرحله"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
              >
                {choices}
              </KitSelect>
            )}
          />
          <label>
            اقدام بعدی
            <Input {...register("next")} />
          </label>
          <label>
            تاریخ پیگیری
            <Controller
              name="due"
              control={control}
              render={({ field }) => (
                <DatePicker
                  calendar={arabic}
                  locale={arabicFa}
                  value={
                    field.value ? new Date(field.value + "T12:00:00") : null
                  }
                  onChange={(date) =>
                    field.onChange(
                      date
                        ?.convert(gregorian, gregorianEn)
                        .format("YYYY-MM-DD") ?? "",
                    )
                  }
                  containerClassName="w-full"
                  inputClass="input input-md w-full"
                  format="YYYY/MM/DD"
                  calendarPosition="bottom-right"
                />
              )}
            />
          </label>
          <label>
            شماره و شرایط قرارداد
            <Input textArea {...register("contract")} />
          </label>
          <label>
            یادداشت پیگیری جدید
            <Input textArea {...register("note")} />
          </label>
          {!!Object.keys(errors).length && (
            <p role="alert">نام، شماره تلفن و طول متن را بررسی کنید.</p>
          )}
          {alert}
          <Button type="submit" variant="solid" loading={save.isPending}>
            ذخیره
          </Button>
          {row && (
            <>
              <Button
                type="button"
                disabled={save.isPending}
                onClick={() => {
                  if (confirm("این سرنخ و سوابق آن حذف شود؟"))
                    save.mutate(identity, { onSuccess: () => edit(undefined) });
                }}
              >
                حذف سرنخ
              </Button>
              <h5>سوابق پیگیری</h5>
              {[row.details, ...row.history].map((x, i) => (
                <div key={i} className="border-b pb-3 break-words">
                  <b>
                    {stages[x.stage]} ·{" "}
                    {i === 0
                      ? "آخرین وضعیت"
                      : new Date(row.history[i - 1].at).toLocaleDateString(
                          "fa-IR",
                        )}
                  </b>
                  <p>{x.note}</p>
                  <small>
                    {x.next} {x.due} {x.contract}
                  </small>
                </div>
              ))}
            </>
          )}
        </form>
      </Drawer>
    </main>
  );
}
