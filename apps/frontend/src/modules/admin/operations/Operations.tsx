"use client";
import Overview from "../overview/Overview";
import { useState } from "react";
import { usePermissions } from "@repo/api/users/users.hooks";
import { useOperations } from "@repo/api/operations/operations.hooks";
import { SettingsForm } from "./SettingsForm/SettingsForm";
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
} from "react-icons/tb";
import { sections } from "@/features/portal/navigation";
const stats = [
  ["users", TbUsers, "bg-sky-100 text-sky-700", "/users"],
  ["blocked", TbUserOff, "bg-rose-100 text-rose-700", "/operations/access"],
  ["pending", TbInbox, "bg-amber-100 text-amber-700", "/users/roles"],
  ["resources", TbCategory, "bg-violet-100 text-violet-700", "/resources"],
  ["media", TbPhoto, "bg-emerald-100 text-emerald-700", "/media"],
] as const;
const actions: Record<string, string> = {
  "user-create": "ایجاد حساب کاربر",
  "user-update": "ویرایش اطلاعات کاربر",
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
export default function Operations({ section = "home" }: { section?: string }) {
  const [q, set] = useState("");
  const can = usePermissions();
  const { overview, panel, save, change } = useOperations(
    q,
    section !== "home" || can("operations"),
  );
  const data = panel.data;
  const home = section === "home";
  const title = sections("admin")
    .flatMap((g) => g.items)
    .find(([url]) => url === "/operations/" + section)?.[1];
  return (
    <main className="space-y-6" dir="rtl">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <h3>{title ?? "داشبورد مدیریت"}</h3>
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
      {section === "access" && data && (
        <AdaptiveCard>
          <Input
            prefix={<TbSearch />}
            placeholder="نام یا موبایل"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          {data?.users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center gap-4 border-b py-5"
            >
              <Avatar shape="circle">{u.firstname?.[0] || "؟"}</Avatar>
              <Link className="grow" href={"/admin/users/" + u.id}>
                {u.firstname} {u.lastname} · <bdi>{u.phone_number}</bdi>
              </Link>
              <div className="w-48">
                <Select<{ label: string; value: string }, false>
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
              <Button
                size="sm"
                className="text-red-500"
                onClick={() =>
                  confirm("وضعیت حساب تغییر کند؟") &&
                  change.mutate({ id: u.id, body: { blocked: !u.blocked } })
                }
              >
                {u.blocked ? "رفع مسدودی" : "مسدود کردن"}
              </Button>
            </div>
          ))}
        </AdaptiveCard>
      )}
      {section === "settings" && data && (
        <AdaptiveCard>
          <SettingsForm settings={data.settings} save={(v) => save.mutate(v)} />
          {save.isSuccess && "ذخیره شد"}
        </AdaptiveCard>
      )}
      {section === "roles" && data && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.profiles.map((p) => (
            <AdaptiveCard key={p.name}>
              <h5 className="flex gap-3 mb-5 items-center">
                <TbShieldCheck className="text-primary" />
                {roles[p.name]}
              </h5>
              <div className="flex gap-2 flex-wrap">
                {p.permissions.map((k) => (
                  <Tag key={k}>{k === "*" ? "همه مجوزها" : k}</Tag>
                ))}
              </div>
            </AdaptiveCard>
          ))}
        </div>
      )}
      {(home || section === "activity") && (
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
              {data.events.slice(0, home ? 6 : 100).map((e, i) => {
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
