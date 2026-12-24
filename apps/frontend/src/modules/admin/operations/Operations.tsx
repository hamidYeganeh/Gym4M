"use client";
import Records from "@/components/shared/Records";
import DashboardHeader from "@/features/portal/DashboardHeader";
import Overview from "../overview/Overview";
import { useState } from "react";
import { usePermissions } from "@repo/api/users/users.hooks";
import { useLogs, useOperations } from "@repo/api/operations/operations.hooks";
import Drawer from "@repo/ui/kit/Drawer";
import { SettingsForm } from "./SettingsForm/SettingsForm";
import {
  ListTools,
  useRouteValue,
  usePagedList,
} from "@/features/portal/ListTools";
import Input from "@repo/ui/kit/Input";
import AdaptiveCard from "@/components/shared/AdaptiveCard";
import Link from "next/link";
const labels: Record<string, string> = {
  users: "کاربران",
  blocked: "مسدود",
  pending: "در انتظار بررسی",
  resources: "منابع",
  media: "تصاویر",
};
const roles: Record<string, string> = {
  super: "مدیر کل",
  admin: "مدیر",
  support: "پشتیبانی",
  finance: "مالی",
  resources: "مدیر منابع",
  content: "محتوا",
  moderator: "ناظر",
  viewer: "مشاهده‌گر",
};
import ResourceOverview from "@/features/portal/ResourceOverview";
import Select from "@repo/ui/kit/Select";
import Avatar from "@repo/ui/kit/Avatar";
import Tag from "@repo/ui/kit/Tag";
import Button from "@repo/ui/kit/Button";
import {
  TbUsers,
  TbUserOff,
  TbInbox,
  TbCategory,
  TbPhoto,
  TbChevronLeft,
  TbActivity,
  TbShieldCheck,
  TbSearch,
} from "@repo/icons";
import { sections } from "@/features/portal/navigation";
const stats = [
  ["users", TbUsers, "bg-info-subtle text-info", "/users"],
  ["blocked", TbUserOff, "bg-error-subtle text-error", "/operations/access"],
  ["pending", TbInbox, "bg-warning-subtle text-warning", "/users/roles"],
  ["resources", TbCategory, "bg-primary-subtle text-primary", "/resources"],
  ["media", TbPhoto, "bg-success-subtle text-success", "/media"],
] as const;
const actions: Record<string, string> = {
  "user-create": "ایجاد حساب کاربر",
  "user-update": "ویرایش اطلاعات کاربر",
  seed: "داده اولیه",
  services_answer: "پاسخ به درخواست",
  services_ticket: "درخواست پشتیبانی",
  login: "ورود به حساب",
  access: "تغییر دسترسی",
  create: "ایجاد منبع",
  legacy: "انتقال اطلاعات",
  settings: "تغییر تنظیمات",
  update: "ویرایش",
  delete: "حذف",
  restore: "بازیابی",
  activate: "فعال‌سازی",
  deactivate: "غیرفعال‌سازی",
  "hard-delete": "حذف دائمی",
};
function LogViewer() {
  const [q, find] = useRouteValue<string>("log", "");
  const [page, setPage] = useState(1);
  const [key, select] = useState("");
  const logs = useLogs(q, page);
  const list = logs.data ?? [];
  const item = list.find((e) => e.key === key) ?? list[0];
  return (
    <AdaptiveCard>
      <div className="flex items-center flex-wrap gap-3 mb-5">
        <h4 className="grow">گزارش فعالیت سامانه</h4>
        <div className="w-full sm:max-w-sm">
          <Input
            aria-label="جست‌وجوی لاگ"
            placeholder="نام کاربر، شناسه، کد عملیات یا جزئیات"
            value={q}
            onChange={(e) => {
              find(e.target.value);
              setPage(1);
              select("");
            }}
          />
        </div>
      </div>
      {logs.isError ? (
        <p role="alert">دریافت گزارش ممکن نیست</p>
      ) : logs.isPending ? (
        <div className="h-96 animate-pulse bg-gray-400/10" />
      ) : !item ? (
        <p>فعالیتی یافت نشد</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(0,1.5fr)]">
          <section className="space-y-5 min-w-0 rounded-2xl bg-gray-400/5 p-5">
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg">
              #{item.key}
            </span>
            <h4>{actions[item.action] ?? item.action}</h4>
            <dl className="grid sm:grid-cols-2 gap-5">
              {[
                ["ثبت‌کننده", item.person || item.actor || "سامانه"],
                ["زمان ثبت", new Date(item.created_at).toLocaleString("fa-IR")],
                ["کد عملیات", item.action],
                ["شناسه مرتبط", item.subject ?? "—"],
              ].map(([label, v]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs mb-2">{label}</dt>
                  <dd className="font-bold break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <h5>جزئیات ثبت‌شده</h5>
            {["payload", "response", "error"].map(
              (key, i) =>
                item.details?.[key] != null && (
                  <details key={key} open>
                    <summary>
                      {["داده‌های درخواست", "نتیجه ثبت‌شده", "خطا"][i]}
                    </summary>
                    <pre
                      dir="ltr"
                      className="rounded-xl bg-gray-400/10 p-4 whitespace-pre-wrap break-all"
                    >
                      {JSON.stringify(item.details[key], null, 2)}
                    </pre>
                  </details>
                ),
            )}
            <pre
              dir="ltr"
              className="rounded-2xl bg-gray-400/10 p-4 whitespace-pre-wrap break-all"
            >
              {JSON.stringify(
                Object.fromEntries(
                  Object.entries(item.details ?? {}).filter(
                    ([key]) => !["payload", "response", "error"].includes(key),
                  ),
                ),
                null,
                2,
              )}
            </pre>
            {item.details?.caseId != null && (
              <Link
                className="block text-primary"
                href={
                  "/admin/community/tickets?case=" + String(item.details.caseId)
                }
              >
                مشاهده درخواست
              </Link>
            )}
          </section>
          <aside className="lg:order-first">
            <h5 className="mb-4">
              خط زمانی · {item.total.toLocaleString("fa-IR")} رویداد
            </h5>
            <div className="max-h-[55vh] overflow-auto">
              {list.map((e, index) => (
                <div key={e.key}>
                  {" "}
                  {(!index ||
                    new Date(list[index - 1]!.created_at).toLocaleDateString(
                      "fa-IR",
                    ) !==
                      new Date(e.created_at).toLocaleDateString("fa-IR")) && (
                    <h6 className="py-3 text-xs">
                      {new Date(e.created_at).toLocaleDateString("fa-IR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </h6>
                  )}
                  <button
                    key={e.key}
                    type="button"
                    aria-pressed={e.key === item.key}
                    className="flex items-start gap-3 text-start w-full p-3 rounded-xl aria-pressed:bg-primary/10 hover:bg-gray-400/10"
                    onClick={() => select(e.key)}
                  >
                    <span className="rounded-full bg-primary-subtle text-primary grid place-items-center size-9 shrink-0">
                      {e.person?.[0] || "●"}
                    </span>
                    <span className="grid gap-1 border-s-2 border-primary/30 ps-3">
                      <b>{e.person || "سامانه"}</b>
                      <time className="text-xs">
                        {new Date(e.created_at).toLocaleString("fa-IR")}
                      </time>
                      {actions[e.action] ?? e.action}
                    </span>
                  </button>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4">
              <Button
                size="xs"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                قبلی
              </Button>
              {page.toLocaleString("fa-IR")}
              <Button
                size="xs"
                disabled={page * 20 >= item.total}
                onClick={() => setPage(page + 1)}
              >
                بعدی
              </Button>
            </div>
          </aside>
        </div>
      )}
    </AdaptiveCard>
  );
}
export default function Operations({ section = "home" }: { section?: string }) {
  const [q, set] = useRouteValue<string>("q", "");
  const can = usePermissions();
  const { overview, panel, save, change } = useOperations(
    q,
    section !== "home" || can("operations"),
  );
  const data = panel.data;
  const users = usePagedList(
    data?.users ?? [],
    (u) => u.firstname + " " + u.lastname,
    "access",
  );
  const events = usePagedList(
    data?.events ?? [],
    (e) => String(e.action),
    "events",
  );
  const [settingsOpen, showSettings] = useState(false);
  const closeSettings = () => {
    if (!save.isPending) showSettings(false);
  };
  const home = section === "home";
  const title = sections("admin")
    .flatMap((g) => g.items)
    .find(([url]) => url === "/operations/" + section)?.[1];
  return (
    <main className="space-y-6" dir="rtl">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        {home ? <DashboardHeader portal="admin" /> : <h3>{title}</h3>}
        {home ? (
          <Link href="/admin/users/roles">
            <Button variant="solid" icon={<TbInbox />}>
              بررسی درخواست‌ها
            </Button>
          </Link>
        ) : (
          <Link href="/admin/operations">داشبورد مدیریت</Link>
        )}
      </div>
      {home && <Overview />}
      {home && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {stats.map(([key, Icon, color, url]) => (
            <Link key={key} href={"/admin" + url}>
              <AdaptiveCard bodyClass="!p-5">
                <div className="flex justify-between gap-2 items-center">
                  <Avatar
                    className={color}
                    shape="round"
                    size={42}
                    icon={<Icon />}
                  />
                  <TbChevronLeft size={18} />
                </div>
                <div className="mt-5 mb-1">{labels[key]}</div>
                <h3>
                  {overview.data
                    ? Number(overview.data[key]).toLocaleString("fa-IR")
                    : "—"}
                </h3>
              </AdaptiveCard>
            </Link>
          ))}
        </div>
      )}
      {home && <ResourceOverview portal="admin" />}
      {!home && panel.isError && <p>این بخش به دسترسی مدیر کل نیاز دارد.</p>}
      {(change.isError || save.isError) && (
        <p role="alert">تغییر ثبت نشد. دسترسی و اطلاعات حساب را بررسی کنید.</p>
      )}
      {(section === "access" || section === "roles") && data && (
        <AdaptiveCard>
          <ListTools>
            <Input
              prefix={<TbSearch />}
              placeholder="نام یا موبایل"
              value={q}
              onChange={(e) => set(e.target.value)}
            />
          </ListTools>
          {users.controls}
          <Records
            rows={users.data}
            fields={[
              [
                "کاربر",
                (u) => (
                  <Link className="grow" href={"/admin/users/" + u.id}>
                    {u.firstname} {u.lastname} · <bdi>{u.phone_number}</bdi>
                  </Link>
                ),
              ],
              [
                "سطح دسترسی",
                (u) => (
                  <div className="w-56">
                    <Select<{ label: string; value: string }, false>
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                      aria-label="سطح دسترسی"
                      isDisabled={change.isPending}
                      options={[
                        { label: "بدون مدیریت", value: "" },
                        ...data.profiles.map((p) => ({
                          label: roles[p.name],
                          value: p.name,
                        })),
                      ]}
                      value={
                        u.roles.includes("admin")
                          ? {
                              value: u.admin_profile,
                              label: roles[u.admin_profile],
                            }
                          : { label: "بدون مدیریت", value: "" }
                      }
                      onChange={(v) => {
                        if (
                          v &&
                          confirm("سطح دسترسی تغییر کند و نشست‌ها بسته شوند؟")
                        )
                          change.mutate({
                            id: u.id,
                            body: { profile: v.value || null },
                          });
                      }}
                    />
                  </div>
                ),
              ],
              [
                "وضعیت",
                (u) => (
                  <Button
                    size="sm"
                    className="text-error"
                    onClick={() =>
                      confirm("وضعیت حساب تغییر کند؟") &&
                      change.mutate({ id: u.id, body: { blocked: !u.blocked } })
                    }
                  >
                    {u.blocked ? "رفع مسدودی" : "مسدود کردن"}
                  </Button>
                ),
              ],
            ]}
          />
        </AdaptiveCard>
      )}
      {section === "settings" && data && (
        <AdaptiveCard>
          <h5>{data.settings.site_name}</h5>
          <p className="my-3">{data.settings.support_email}</p>
          <Button onClick={() => showSettings(true)}>ویرایش تنظیمات</Button>
          <Drawer
            placement="right"
            width="min(480px,100vw)"
            title="تنظیمات سامانه"
            isOpen={settingsOpen}
            onClose={closeSettings}
            onRequestClose={closeSettings}
          >
            {save.isError && <p role="alert">ذخیره انجام نشد.</p>}
            <SettingsForm
              settings={data.settings}
              save={(v) =>
                save.mutate(v, { onSuccess: () => showSettings(false) })
              }
            />
          </Drawer>
          {save.isSuccess && "ذخیره شد"}
        </AdaptiveCard>
      )}
      {section === "roles" && data && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.profiles.map((p) => (
            <AdaptiveCard key={p.name}>
              <h5 className="flex gap-3 mb-5 items-center">
                <TbShieldCheck className="text-primary" />
                {roles[p.name] ?? p.name}
              </h5>
              <div className="border-t pt-4 flex gap-2 flex-wrap">
                {p.permissions.map((k) => (
                  <Tag key={k}>{k === "*" ? "همه مجوزها" : k}</Tag>
                ))}
              </div>
            </AdaptiveCard>
          ))}
        </div>
      )}
      {section === "activity" && <LogViewer />}
      {home && (
        <div className={home ? "grid items-start gap-6 xl:grid-cols-3" : ""}>
          {home && (
            <AdaptiveCard>
              <h5 className="mb-4">دسترسی سریع</h5>
              {sections("admin")
                .flatMap((g) => g.items)
                .slice(1, 7)
                .map(([url, label, Icon]) => (
                  <Link
                    key={url}
                    href={"/admin" + url}
                    className="flex items-center gap-3 py-3.5 hover:text-primary"
                  >
                    <Icon size={21} />
                    <span className="grow">{label}</span>
                    <TbChevronLeft />
                  </Link>
                ))}
            </AdaptiveCard>
          )}
          {data && (
            <AdaptiveCard className="xl:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h5>فعالیت‌های اخیر</h5>
                {home && (
                  <Link
                    className="text-primary"
                    href="/admin/operations/activity"
                  >
                    مشاهده همه
                  </Link>
                )}
              </div>
              {!home && events.controls}
              {(home ? data.events.slice(0, 6) : events.data).map((e, i) => {
                const u = data.users.find((x) => x.id === e.actor);
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-3 border-b last:border-none"
                  >
                    <Avatar
                      size={36}
                      className="bg-primary-subtle text-primary"
                      icon={<TbActivity />}
                    />
                    <div className="grow min-w-0">
                      <h6>{actions[e.action] ?? e.action}</h6>
                      <p className="truncate">
                        {u ? [u.firstname, u.lastname].join(" ") : "سامانه"} ·{" "}
                        {String(e.details?.name ?? e.details?.portal ?? "")}
                      </p>
                      {!home && (
                        <p className="text-xs break-all">{e.subject}</p>
                      )}
                    </div>
                    <time className="text-xs">
                      {new Date(e.created_at).toLocaleString("fa-IR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </time>
                  </div>
                );
              })}
            </AdaptiveCard>
          )}
        </div>
      )}
    </main>
  );
}
