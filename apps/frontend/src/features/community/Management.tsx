"use client";
import { useState, useEffect } from "react";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import Drawer from "@repo/ui/kit/Drawer";

import Switcher from "@repo/ui/kit/Switcher";
import type { Dashboard, Action } from "@repo/api/community/community.dto";
import KitSelect from "@/components/shared/KitSelect";
import DataTable from "@/components/shared/DataTable";
import { usePagedList, useRouteValue } from "../portal/ListTools";
import { Metrics } from "../portal/Insights";
import { CampaignForm } from "./CampaignForm/CampaignForm";
type Props = {
  data: Dashboard;
  save: (a: Action) => void;
  busy: boolean;
  failed: boolean;
  success?: boolean;
};
const states = {
  pending: "در انتظار بررسی",
  approved: "تأیید شده",
  rejected: "رد شده",
};
const fa = (n: number) =>
  n.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
const date = (v: string) => new Date(v).toLocaleDateString("fa-IR");
export function Reviews({ data, save, busy }: Props) {
  const rows = data.reviews ?? [];
  const [q, find] = useRouteValue<string>("q", "");
  const [status, filter] = useRouteValue<string>("status", "");
  const [stars, rate] = useRouteValue<string>("stars", "");
  const [id, open] = useState("");
  const item = rows.find((x) => x.id === id);
  const list = usePagedList(
    rows.filter(
      (r) =>
        (!status || status === r.status) &&
        (!stars || +stars === r.stars) &&
        [r.name, r.author_name, r.body].join(" ").includes(q.trim()),
    ),
    (r) => r.name ?? "",
    "reviews",
  );
  return (
    <div className="space-y-5 club-reviews">
      <Metrics
        items={[
          ["کل نظرات", rows.length],
          [
            "در انتظار بررسی",
            rows.filter((r) => r.status === "pending").length,
          ],
          ["تأیید شده", rows.filter((r) => r.status === "approved").length],
          [
            "میانگین امتیاز",
            rows.length
              ? fa(rows.reduce((n, r) => n + r.stars, 0) / rows.length)
              : "—",
          ],
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <div className="grow">
          <Input
            placeholder="جست‌وجوی نویسنده، باشگاه یا متن"
            value={q}
            onChange={(e) => find(e.target.value)}
          />
        </div>
        <KitSelect
          aria-label="وضعیت نظر"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">همه وضعیت‌ها</option>
          {Object.entries(states).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </KitSelect>
        <KitSelect
          aria-label="امتیاز"
          value={stars}
          onChange={(e) => rate(e.target.value)}
        >
          <option value="">همه امتیازها</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {fa(n)} ستاره
            </option>
          ))}
        </KitSelect>
        {list.controls}
      </div>
      <DataTable<(typeof list.data)[number]>
        data={list.data}
        hidePagination
        selectable
        className="w-full text-start"
        emptyMessage="نظری با این مشخصات پیدا نشد."
        columns={[
          {
            id: "author",
            header: "باشگاه و نویسنده",
            cell: ({ row: { original: r } }) => {
              return (
                <>
                  <b>{r.name}</b>
                  <small className="block">{r.author_name}</small>
                </>
              );
            },
          },
          {
            id: "stars",
            header: "امتیاز",
            cell: ({ row: { original: r } }) => {
              return (
                <>
                  <div className="whitespace-nowrap text-warning">
                    ★ {fa(r.stars)}
                  </div>
                </>
              );
            },
          },
          {
            id: "body",
            header: "متن نظر",
            cell: ({ row: { original: r } }) => {
              return (
                <>
                  <div className="max-w-52 truncate">{r.body}</div>
                </>
              );
            },
          },
          {
            id: "status",
            header: "وضعیت",
            cell: ({ row: { original: r } }) => {
              return (
                <>
                  <span
                    className={
                      "rounded-lg px-2 py-1 whitespace-nowrap " +
                      (r.status === "approved"
                        ? "bg-success-subtle"
                        : r.status === "rejected"
                          ? "bg-error-subtle"
                          : "bg-warning-subtle")
                    }
                  >
                    {states[r.status ?? "pending"]}
                  </span>
                </>
              );
            },
          },
          {
            id: "date",
            header: "تاریخ",
            cell: ({ row: { original: r } }) => {
              return <>{date(r.created_at!)}</>;
            },
          },
          {
            id: "actions",
            header: "",
            cell: ({ row: { original: r } }) => {
              return (
                <>
                  <Button size="sm" onClick={() => open(r.id)}>
                    بررسی
                  </Button>
                </>
              );
            },
          },
        ]}
      />
      <Drawer
        placement="right"
        width="min(540px,100vw)"
        title="بررسی نظر"
        isOpen={!!item}
        onClose={() => open("")}
        onRequestClose={() => open("")}
      >
        {item && (
          <section dir="rtl" className="space-y-4  break-words">
            <h4>بررسی نظر · {item.name}</h4>
            <p>
              {item.author_name} · {fa(item.stars)} از ۵ ·{" "}
              {date(item.created_at!)}
            </p>
            <p className="p-4 rounded-xl bg-gray-100 dark:bg-gray-800 whitespace-pre-wrap">
              {item.body}
            </p>
            {item.reply && <p>پاسخ باشگاه · {item.reply}</p>}
            {item.reviewed_at && (
              <p>
                آخرین بررسی · {item.reviewer} · {date(item.reviewed_at)}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {(["approved", "rejected", "pending"] as const).map((s, i) => (
                <Button
                  key={s}
                  loading={busy}
                  disabled={busy || item.status === s}
                  variant={i === 0 ? "solid" : "default"}
                  onClick={() => {
                    save({ action: "reviewStatus", id: item.id, status: s });
                    open("");
                  }}
                >
                  {["تأیید و انتشار", "رد نظر", "بازگشت به بررسی"][i]}
                </Button>
              ))}
            </div>
          </section>
        )}
      </Drawer>
    </div>
  );
}
type Offer = NonNullable<Dashboard["offers"]>[number];
function state(o: Offer) {
  return Date.parse(o.expires) <= Date.now()
    ? "منقضی"
    : o.active
      ? "فعال"
      : "متوقف";
}
export function Offers({ data, save, busy, failed, success }: Props) {
  const [pending, setPending] = useState<{ id: string; active?: boolean }>();
  const rows = (data.offers ?? []).flatMap((o) => {
    if (!busy || pending?.id !== o.id) return [o];
    return pending.active === undefined
      ? []
      : [{ ...o, active: pending.active }];
  });
  const [q, find] = useRouteValue<string>("q", "");
  const [status, filter] = useRouteValue<string>("status", "");
  const [edit, open] = useState<Offer | null>();
  const list = usePagedList(
    rows.filter(
      (o) =>
        (!status || state(o) === status) &&
        (o.code + " " + (o.club_name ?? "سراسری"))
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    ),
    (o) => o.code,
    "offers",
  );
  useEffect(() => {
    if (success) open(undefined);
  }, [success]);
  const close = () => open(undefined);
  return (
    <div className="space-y-4">
      <Metrics
        items={[
          ["تمام کدها", rows.length],
          ["فعال", rows.filter((o) => state(o) === "فعال").length],
          ["منقضی", rows.filter((o) => state(o) === "منقضی").length],
          ["دفعات استفاده", rows.reduce((n, o) => n + (o.uses ?? 0), 0)],
        ]}
      />
      <div className="flex gap-3 flex-wrap">
        <div className="grow">
          <Input
            value={q}
            placeholder="کد یا نام باشگاه"
            onChange={(e) => find(e.target.value)}
          />
        </div>
        <KitSelect
          aria-label="وضعیت تخفیف"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">همه وضعیت‌ها</option>
          {["فعال", "متوقف", "منقضی"].map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </KitSelect>
        {list.controls}
        <Button variant="solid" onClick={() => open(null)}>
          ساخت تخفیف
        </Button>
      </div>
      <DataTable<(typeof list.data)[number]>
        data={list.data}
        hidePagination
        selectable
        className="w-full text-start"
        emptyMessage="کدی با این مشخصات پیدا نشد."
        columns={[
          {
            id: "code",
            header: "کد و دامنه",
            cell: ({ row: { original: o } }) => {
              return (
                <>
                  <b>{o.code}</b>
                  <small className="block">{o.club_name ?? "سراسری"}</small>
                </>
              );
            },
          },
          {
            id: "percent",
            header: "تخفیف",
            cell: ({ row: { original: o } }) => {
              return <>{fa(o.percent)}٪</>;
            },
          },
          {
            id: "usage",
            header: "مصرف / رزرو",
            cell: ({ row: { original: o } }) => {
              return (
                <>
                  {fa(o.uses ?? 0)} از {fa(o.total ?? 0)}
                </>
              );
            },
          },
          {
            id: "ratio",
            header: "سهم استفاده",
            cell: ({ row: { original: o } }) => {
              const ratio = o.total ? (100 * (o.uses ?? 0)) / o.total : 0;
              return (
                <>
                  {o.total ? fa(ratio) + "٪" : "—"}
                  <div className="h-1.5 rounded bg-gray-400/20">
                    <div
                      className="h-full rounded bg-primary"
                      style={{ width: ratio + "%" }}
                    />
                  </div>
                </>
              );
            },
          },
          {
            id: "expires",
            header: "انقضا",
            cell: ({ row: { original: o } }) => {
              return <>{date(o.expires)}</>;
            },
          },
          {
            id: "status",
            header: "وضعیت",
            cell: ({ row: { original: o } }) => {
              return (
                <>
                  <Switcher
                    aria-label={"فعال‌سازی " + o.code}
                    disabled={busy || state(o) === "منقضی"}
                    checked={state(o) === "فعال"}
                    isLoading={busy && pending?.id === o.id}
                    onChange={(active) => {
                      setPending({ id: o.id, active });
                      save({
                        action: "editOffer",
                        id: o.id,
                        code: o.code,
                        percent: o.percent,
                        expires: o.expires,
                        active,
                      });
                    }}
                  />
                  <small className="block">{state(o)}</small>
                </>
              );
            },
          },
          {
            id: "actions",
            header: "",
            cell: ({ row: { original: o } }) => {
              return (
                <>
                  <Button size="xs" onClick={() => open(o)}>
                    ویرایش
                  </Button>{" "}
                  <Button
                    size="xs"
                    disabled={busy}
                    onClick={() => {
                      if (
                        confirm("کد " + o.code + " از فهرست حذف و غیرفعال شود؟")
                      ) {
                        setPending({ id: o.id });
                        save({ action: "deleteOffer", id: o.id });
                      }
                    }}
                  >
                    حذف
                  </Button>
                </>
              );
            },
          },
        ]}
      />
      <p className="text-xs">
        سهم استفاده از کل رزروهای قطعی و لغونشدهٔ باشگاه یا کل سامانه برای کد
        سراسری، از ابتدای ثبت رزروها محاسبه می‌شود.
      </p>
      <Drawer
        placement="right"
        width="min(620px,100vw)"
        title={edit ? "ویرایش تخفیف" : "ساخت کمپین تخفیف"}
        isOpen={edit !== undefined}
        onClose={close}
        onRequestClose={close}
      >
        <section dir="rtl" className="space-y-5 ">
          {failed && (
            <p role="alert">ثبت انجام نشد. کد تکراری یا اطلاعات نامعتبر است.</p>
          )}
          {edit ? (
            <form
              key={edit.id}
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                save({
                  action: "editOffer",
                  id: edit.id,
                  code: String(f.get("code")),
                  percent: Number(f.get("percent")),
                  expires: new Date(String(f.get("expires"))).toISOString(),
                  active: edit.active ?? false,
                });
              }}
            >
              <label>
                کد انگلیسی
                <Input
                  name="code"
                  dir="ltr"
                  required
                  pattern="[a-zA-Z0-9_\-]{3,24}"
                  defaultValue={edit.code}
                />
              </label>
              <label>
                درصد تخفیف
                <Input
                  type="number"
                  min={1}
                  max={99}
                  name="percent"
                  required
                  defaultValue={edit.percent}
                />
              </label>
              <label>
                زمان پایان به وقت دستگاه
                <Input
                  type="datetime-local"
                  name="expires"
                  required
                  defaultValue={new Date(
                    Date.parse(edit.expires) -
                      new Date(edit.expires).getTimezoneOffset() * 60000,
                  )
                    .toISOString()
                    .slice(0, 16)}
                />
              </label>
              <Button type="submit" variant="solid" loading={busy}>
                ذخیره تغییرات
              </Button>
            </form>
          ) : (
            <CampaignForm
              options={{
                clubs: (data.clubs ?? []).map((c) => ({
                  value: c.id,
                  label: c.name,
                })),
              }}
              save={save}
              busy={busy}
            />
          )}
        </section>
      </Drawer>
    </div>
  );
}
