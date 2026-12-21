"use client";
import { Insights, localDay } from "@/features/portal/Insights";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import { useState } from "react";
import { ApiError } from "@repo/api/http";
import type {
  Panel,
  Items,
  Ad,
  Contact,
  Command,
  State,
} from "@repo/api/engagement/engagement.dto";
import { useEngagement } from "@repo/api/engagement/engagement.hooks";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { TbUsers, TbTargetArrow, TbChartBar, TbPlus } from "react-icons/tb";
import DataTable, { type ColumnDef } from "@/components/shared/DataTable";
import { inputClass } from "../community/FormShell";
import { ContactForm } from "./ContactForm/ContactForm";
import { AdForm } from "./AdForm/AdForm";
import { RejectForm } from "./RejectForm/RejectForm";
import { day, today, states, stages } from "./labels";
type Item = Ad | Contact;
const pct = (clicks: number, views: number) =>
  views
    ? (clicks / views).toLocaleString("fa-IR", {
        style: "percent",
        maximumFractionDigits: 1,
      })
    : "—";
const due = (x: Contact) => !!x.due && x.due <= today();
function status(x: Ad, active: boolean) {
  if (Date.parse(x.ends) <= Date.now()) return "ended";
  if (x.state !== "approved") return x.state;
  if (!active) return "inactive";
  return Date.parse(x.starts) > Date.now() ? "scheduled" : "approved";
}
function Stats({ entries }: { entries: [string, string | number][] }) {
  return (
    <div className="grid gap-2 grid-cols-3">
      {entries.map(([label, value], i) => {
        const Icon = [TbUsers, TbTargetArrow, TbChartBar][i]!;
        return (
          <div
            key={label}
            className={
              "rounded-2xl py-3 px-2 sm:p-5 flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-xs sm:text-sm text-center sm:text-start " +
              (i === 0
                ? "bg-gray-950 text-white"
                : "border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800")
            }
          >
            <span className="rounded-2xl bg-lime-300 text-gray-950 p-2 sm:p-3">
              <Icon size={24} />
            </span>
            <div>
              {label}
              <div className="text-2xl font-bold">
                {value.toLocaleString("fa-IR")}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default function Workspace({
  portal,
  kind,
}: {
  portal: Panel;
  kind: keyof Items;
}) {
  const [selected, select] = useState<string>();
  const { view, save } = useEngagement(
    portal,
    kind,
    portal === "admin" ? undefined : selected,
  );
  const [editing, edit] = useState<Item | "new">();
  const [filter, setFilter] = useRouteValue<string>("filter", ""),
    [search, find] = useRouteValue<string>("search", ""),
    [page, setPage] = useState(1),
    [size, setSize] = useState(10);
  const data = view.data,
    crm = kind === "crm";
  const club = data?.clubs.find((c) => c.id === selected) ?? data?.clubs[0];
  const fields: Record<string, (x: Item) => unknown> = {
    name: (x) => ("stage" in x ? x.name : x.title),
    status: (x) => ("stage" in x ? x.stage : x.state),
    time: (x) => ("stage" in x ? x.due : x.starts),
    count: (x) => ("stage" in x ? x.visits : x.views),
  };
  const { order, onSort } = useOrder<Item>(fields, setPage);
  if (view.isError)
    return (
      <Card role="alert">
        {view.error instanceof ApiError && view.error.status === 403
          ? "به این بخش دسترسی ندارید"
          : "دریافت اطلاعات ناموفق بود"}{" "}
        <Button onClick={() => view.refetch()}>تلاش دوباره</Button>
      </Card>
    );
  if (!data) return <Card>در حال دریافت اطلاعات…</Card>;
  if (!club) return <Card>ابتدا یک باشگاه ثبت کنید.</Card>;
  const active = club.status === "active";
  const items = data.items;
  const contacts = items.filter((x): x is Contact => "stage" in x);
  const ads = items.filter((x): x is Ad => "state" in x);
  const views = ads.reduce((n, x) => x.views + n, 0),
    clicks = ads.reduce((n, x) => x.clicks + n, 0);
  const filtered = order(
    items.filter((x) => {
      const match =
        "stage" in x
          ? !filter || filter === x.stage || (filter === "due" && due(x))
          : !filter ||
            status(
              x,
              data.clubs.find((c) => c.id === x.club)?.status === "active",
            ) === filter;
      return (
        match &&
        ("stage" in x ? x.name + " " + (x.phone ?? "") : x.title + " " + x.copy)
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      );
    }),
  );
  const current = Math.min(page, Math.ceil(filtered.length / size) || 1);
  function open(item?: Item | "new") {
    edit(item);
    save.reset();
  }
  function submit(v: Command) {
    save.mutate(v, { onSuccess: () => edit(undefined) });
  }
  const props = { club: club.id, busy: save.isPending, save: submit };
  const columns: ColumnDef<Item>[] = [
    {
      header: crm ? "مخاطب" : "آگهی",
      cell: ({ row: { original: x } }) => (
        <div className="min-w-36 max-w-64 whitespace-normal break-words">
          <strong>
            {"stage" in x
              ? x.name
              : x.title +
                " · " +
                (data.clubs.find((c) => c.id === x.club)?.name ?? "")}
          </strong>
          <div className="text-xs mt-1">
            {"stage" in x ? x.phone || "عضو اپلیکیشن" : x.copy}
          </div>
        </div>
      ),
    },
    {
      header: "وضعیت",
      cell: ({ row: { original: x } }) => (
        <span className="inline-block rounded-full bg-gray-100 dark:bg-gray-700 px-3 py-1 whitespace-nowrap">
          {"stage" in x
            ? stages[x.stage]
            : states[
                status(
                  x,
                  data.clubs.find((c) => c.id === x.club)?.status === "active",
                )
              ]}
        </span>
      ),
    },
    {
      header: crm ? "پیگیری بعدی" : "بازه نمایش",
      cell: ({ row: { original: x } }) =>
        "stage" in x ? (
          <span className={due(x) ? "text-amber-500" : ""}>{day(x.due)}</span>
        ) : (
          <span>
            {day(x.starts)} تا {day(x.ends)}
          </span>
        ),
    },
    {
      header: crm ? "مراجعه / آخرین حضور" : "نمایش / کلیک / نرخ",
      cell: ({ row: { original: x } }) =>
        "stage" in x
          ? x.visits + " / " + day(x.last)
          : x.views + " / " + x.clicks + " / " + pct(x.clicks, x.views),
    },
    {
      header: "عملیات",
      cell: ({ row }) => (
        <Button
          size="sm"
          disabled={save.isPending}
          onClick={() => {
            open(row.original);
            window.scrollTo({ top: 0 });
          }}
        >
          {crm ? "پیگیری" : "جزئیات"}
        </Button>
      ),
    },
  ];
  return (
    <section
      className="grid min-w-0 gap-5"
      style={{ gridTemplateColumns: "minmax(0,1fr)" }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3>{crm ? "ارتباط با مشتریان" : "تبلیغات در اپلیکیشن"}</h3>
        <div className="flex flex-wrap items-center gap-2">
          {portal !== "admin" && (
            <KitSelect
              disabled={save.isPending}
              className={inputClass + " max-w-56"}
              aria-label="باشگاه"
              value={club.id}
              onChange={(e) => {
                select(e.target.value);
                open();
                find("");
                setFilter("");
                setPage(1);
              }}
            >
              {data.clubs.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                  {c.pending ? " (" + c.pending + " در انتظار)" : ""}
                </option>
              ))}
            </KitSelect>
          )}
          <Button
            variant="solid"
            icon={<TbPlus />}
            disabled={save.isPending}
            onClick={() => open("new")}
          >
            {crm ? "مخاطب جدید" : "آگهی جدید"}
          </Button>
        </div>
      </header>
      <Stats
        entries={
          crm
            ? [
                ["کل مخاطبان", contacts.length],
                ["موعد پیگیری", contacts.filter(due).length],
                ["اعضا", contacts.filter((x) => x.stage === "member").length],
              ]
            : [
                ["نمایش", views],
                ["کلیک", clicks],
                ["نرخ کلیک", pct(clicks, views)],
              ]
        }
      />
      {crm ? (
        <Insights
          compare
          title="روند پیگیری‌ها"
          series={["پیگیری"]}
          points={contacts.flatMap((x) =>
            x.history.map((h) => ({ day: localDay(h.created), a: 1 })),
          )}
          groupTitle="مراحل ارتباط"
          groups={Object.entries(stages).map(([k, label]) => [
            label,
            contacts.filter((x) => x.stage === k).length,
          ])}
        />
      ) : (
        <Insights
          compare
          title="عملکرد تبلیغات"
          series={["نمایش", "کلیک"]}
          points={ads.flatMap((x) =>
            x.daily.map((d) => ({ day: d.day, a: d.views, b: d.clicks })),
          )}
          groupTitle="وضعیت آگهی‌ها"
          groups={Object.entries(states)
            .map(([k, label]): [string, number] => [
              label,
              ads.filter(
                (x) =>
                  status(
                    x,
                    data.clubs.find((c) => c.id === x.club)?.status ===
                      "active",
                  ) === k,
              ).length,
            ])
            .filter((x) => x[1] > 0)}
        />
      )}
      {!crm && ads.length > 0 && (
        <Card>
          <h5>آگهی‌های برتر از نظر کلیک</h5>
          {ads
            .slice()
            .sort((a, b) => b.clicks - a.clicks || b.views - a.views)
            .slice(0, 5)
            .map((ad, i) => (
              <button
                type="button"
                key={ad.id}
                className="flex items-center gap-3 w-full text-start border-b last:border-0 py-3"
                onClick={() => open(ad)}
              >
                <span className="bg-blue-100 text-blue-800 rounded-full grid place-items-center size-9">
                  {(i + 1).toLocaleString("fa-IR")}
                </span>
                <b className="grow truncate">{ad.title}</b>
                <span>{ad.clicks.toLocaleString("fa-IR")} کلیک</span>
                <span className="bg-emerald-100 text-emerald-900 px-2 rounded-lg">
                  {pct(ad.clicks, ad.views)}
                </span>
              </button>
            ))}
        </Card>
      )}
      {!crm && (
        <p>
          نمایش و کلیک هر ورزشکار واردشده برای هر آگهی روزانه یک‌بار محاسبه
          می‌شود.{" "}
          {portal !== "admin" &&
            !active &&
            "تبلیغات پس از فعال شدن باشگاه نمایش داده می‌شوند."}
        </p>
      )}
      {save.isSuccess && <p role="status">تغییرات ذخیره شد.</p>}
      {save.isError && (
        <p role="alert" className="text-red-500">
          {save.error instanceof ApiError && save.error.status === 409
            ? "اطلاعات تکراری است یا وضعیت تغییر کرده است."
            : "ذخیره انجام نشد. اطلاعات را بررسی کنید."}
        </p>
      )}
      {editing && (
        <Card>
          <div className="flex items-center justify-between">
            <h5>
              {editing === "new"
                ? crm
                  ? "ثبت مخاطب"
                  : "ساخت آگهی"
                : "stage" in editing
                  ? editing.name
                  : editing.title}
            </h5>
            <Button size="sm" disabled={save.isPending} onClick={() => open()}>
              بستن
            </Button>
          </div>
          {editing === "new" ? (
            crm ? (
              <ContactForm key="new" {...props} />
            ) : (
              <>
                {portal === "admin" && (
                  <KitSelect
                    aria-label="باشگاه آگهی"
                    value={club.id}
                    onChange={(e) => select(e.target.value)}
                  >
                    {data.clubs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </KitSelect>
                )}
                <AdForm key={club.id} {...props} clubName={club.name} />
              </>
            )
          ) : "stage" in editing ? (
            <>
              <ContactForm
                key={editing.id ?? editing.member}
                record={editing}
                {...props}
              />
              <h6>تاریخچه ارتباط</h6>
              {editing.history.map((h, i) => (
                <div
                  key={i}
                  className="border-s-2 border-primary ps-4 my-3 break-words"
                >
                  <small>
                    {day(h.created)} · {stages[h.stage]} · پیگیری {day(h.due)}
                  </small>
                  <p>{h.note}</p>
                </div>
              ))}
            </>
          ) : (
            <Review
              key={editing.id}
              ad={editing}
              admin={portal === "admin"}
              {...props}
              club={editing.club}
            />
          )}
        </Card>
      )}
      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <ListTools>
            <input
              className={inputClass}
              placeholder={crm ? "جستجوی نام یا موبایل" : "جستجوی آگهی"}
              value={search}
              onChange={(e) => {
                find(e.target.value);
                setPage(1);
              }}
            />
            <KitSelect
              aria-label="فیلتر وضعیت"
              value={filter}
              className={inputClass + " max-w-52"}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">همه وضعیت‌ها</option>
              {Object.entries(
                crm ? { ...stages, due: "موعد پیگیری" } : states,
              ).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </KitSelect>
          </ListTools>
        </div>
        {filtered.length ? (
          <>
            <div className="md:hidden grid gap-4">
              {filtered.slice((current - 1) * size, current * size).map((x) => (
                <article
                  key={x.id ?? ("member" in x ? x.member : undefined)}
                  className="border-t border-gray-500/20 pt-4 grid gap-2 break-words"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>
                      {"stage" in x
                        ? x.name
                        : x.title +
                          " · " +
                          (data.clubs.find((c) => c.id === x.club)?.name ?? "")}
                    </strong>
                    <small className="rounded-full bg-gray-100 dark:bg-gray-700 px-3 py-1 shrink-0">
                      {"stage" in x
                        ? stages[x.stage]
                        : states[
                            status(
                              x,
                              data.clubs.find((c) => c.id === x.club)
                                ?.status === "active",
                            )
                          ]}
                    </small>
                  </div>
                  {"stage" in x ? (
                    <>
                      <span>
                        {x.phone || "عضو اپلیکیشن"} · {x.visits} مراجعه
                      </span>
                      <span className={due(x) ? "text-amber-500" : ""}>
                        پیگیری بعدی · {day(x.due)}
                      </span>
                    </>
                  ) : (
                    <>
                      <p>{x.copy}</p>
                      <span>
                        {day(x.starts)} تا {day(x.ends)}
                      </span>
                      <small>
                        {x.views} نمایش · {x.clicks} کلیک ·{" "}
                        {pct(x.clicks, x.views)}
                      </small>
                    </>
                  )}
                  <Button
                    disabled={save.isPending}
                    onClick={() => {
                      open(x);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    {crm ? "پیگیری" : "جزئیات"}
                  </Button>
                </article>
              ))}
              {filtered.length > size && (
                <div className="flex justify-between">
                  <Button
                    disabled={current === 1}
                    onClick={() => setPage(current - 1)}
                  >
                    قبلی
                  </Button>
                  <Button
                    disabled={current * size >= filtered.length}
                    onClick={() => setPage(current + 1)}
                  >
                    بعدی
                  </Button>
                </div>
              )}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <DataTable
                columns={columns.map((c, i) => {
                  const key = Object.keys(fields)[i];
                  return key ? { ...c, id: key, accessorFn: fields[key] } : c;
                })}
                onSort={onSort}
                data={filtered.slice((current - 1) * size, current * size)}
                pagingData={{
                  total: filtered.length,
                  pageIndex: current,
                  pageSize: size,
                }}
                onPaginationChange={setPage}
                onSelectChange={(n) => {
                  setSize(n);
                  setPage(1);
                }}
              />
            </div>
          </>
        ) : (
          <p className="py-10 text-center">موردی برای نمایش وجود ندارد.</p>
        )}
      </Card>
    </section>
  );
}
function Review({
  ad,
  admin,
  club,
  busy,
  save,
}: {
  ad: Ad;
  admin: boolean;
  club: string;
  busy: boolean;
  save: (v: Command) => void;
}) {
  const update = (state: State) =>
    save({ action: "status", id: ad.id, club, state });
  return (
    <div className="grid gap-3 my-4 break-words">
      <p>{ad.copy}</p>
      <p>
        {new Date(ad.starts).toLocaleString("fa-IR")} تا{" "}
        {new Date(ad.ends).toLocaleString("fa-IR")}
      </p>
      {ad.reason && <p>دلیل رد · {ad.reason}</p>}
      {Date.parse(ad.ends) > Date.now() && (
        <div>
          {ad.state === "pending" && admin && (
            <>
              <Button
                disabled={busy}
                variant="solid"
                onClick={() => update("approved")}
              >
                تأیید انتشار
              </Button>
              <RejectForm club={club} busy={busy} save={save} id={ad.id} />
            </>
          )}
          {ad.state === "approved" && (
            <Button disabled={busy} onClick={() => update("paused")}>
              توقف نمایش
            </Button>
          )}
          {ad.state === "paused" && (
            <Button disabled={busy} onClick={() => update("pending")}>
              ارسال مجدد برای بررسی
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
