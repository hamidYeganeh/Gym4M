"use client";
import Records from "@/components/shared/Records";
import { useState } from "react";
import { paymentLabels } from "@/features/businesses/paymentLabels";
import Link from "next/link";
import Card from "@repo/ui/kit/Card";
import Avatar from "@repo/ui/kit/Avatar";
import Button from "@repo/ui/kit/Button";
import {
  TbPencil,
  TbLogin,
  TbActivity,
  TbCreditCard,
  TbReceipt,
  TbMessage,
  TbShield,
} from "@repo/icons";
import { mediaUrl } from "@repo/api/media/media.endpoints";
import {
  useUserDetails,
  usePermissions,
  useUserAction,
} from "@repo/api/users/users.hooks";
import type { UserDetails as Profile } from "@repo/api/users/users.dto";
import { UserRoles } from "./UserIdentity";
const date = (s: string) =>
  new Date(s).toLocaleDateString("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "long",
  });
const time = (s: string) =>
  new Date(s).toLocaleTimeString("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
  });
function Identity({ user, open }: { user: Profile; open: () => void }) {
  const can = usePermissions();
  const name =
    (user.firstname + " " + user.lastname).trim() || user.phoneNumber;
  return (
    <Card>
      <Link
        className="ms-auto grid place-items-center size-9 rounded-full bg-gray-100 dark:bg-gray-800"
        href={"/admin/users/" + user.id + "/edit"}
        hidden={!!user.deleted || !can("users.edit")}
        aria-label="ویرایش کاربر"
      >
        <TbPencil size={20} />
      </Link>
      <div className="flex flex-col items-center gap-4 my-5">
        <Avatar
          size={96}
          shape="circle"
          className="bg-orange-200 text-orange-950"
          src={
            user.avatarId
              ? mediaUrl("admin", user.avatarId, "preview")
              : undefined
          }
        >
          {name[0]}
        </Avatar>
        <h4>{name}</h4>
        <UserRoles roles={user.roles} />
      </div>
      <dl className="space-y-6 my-8">
        {[
          ["ایمیل", user.email],
          ["موبایل", user.phoneNumber],
          ["نام کاربری", user.username],
          ["تاریخ تولد", user.birthdate && date(user.birthdate)],
          [
            "آخرین ورود",
            user.lastLogin &&
              date(user.lastLogin) + " • " + time(user.lastLogin),
          ],
          ["وضعیت", user.blocked ? "مسدود" : "فعال"],
        ].map(([title, value]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd className="heading-text font-semibold break-words mt-1">
              <bdi dir={title === "موبایل" ? "ltr" : "auto"}>
                {value || "—"}
              </bdi>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-2 mb-6">
        {user.tags.map((t, i) => (
          <span
            className="rounded-lg px-3 py-1 bg-gray-100 dark:bg-gray-800"
            key={i}
          >
            {t}
          </span>
        ))}
      </div>
      <a
        href={"sms:" + user.phoneNumber}
        className="flex items-center justify-center gap-2 bg-primary text-gray-950 h-12 rounded-xl font-bold"
      >
        <TbMessage />
        ارسال پیامک
      </a>
      <button
        className="mt-4 flex w-full items-center justify-center gap-2 border h-12 rounded-xl text-red-500"
        onClick={open}
      >
        <TbShield />
        مدیریت دسترسی
      </button>
    </Card>
  );
}
function Billing({ user }: { user: Profile }) {
  return (
    <div className="space-y-6 py-5">
      <h6>سوابق خرید</h6>
      <div className="flex gap-3 items-center rounded-xl border p-5">
        <TbReceipt size={26} />
        {user.bookings.length ? (
          <Records
            rows={user.bookings}
            fields={[
              ["نام", (b) => b.name],
              ["تاریخ", (b) => date(b.date)],
              ["مبلغ (تومان)", (b) => b.price.toLocaleString("fa-IR")],
              ["پرداخت", (b) => paymentLabels[b.payment]],
            ]}
          />
        ) : (
          "رزروی ثبت نشده است."
        )}
      </div>
      <h6>نشانی‌ها</h6>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="border rounded-2xl p-5 space-y-2 break-words">
          <h6>نشانی کاربر</h6>
          <p>{user.address || "نشانی ثبت نشده است."}</p>
          <p>{[user.city, user.country].filter(Boolean).join("، ")}</p>
          <p>{user.postalCode}</p>
        </div>
        <div className="border rounded-2xl p-5">
          <h6 className="mb-2">نشانی ارسال</h6>نشانی جداگانه‌ای ثبت نشده است.
        </div>
      </div>
      <h6>روش‌های پرداخت</h6>
      <div className="border rounded-2xl p-5 flex items-center gap-3">
        <TbCreditCard size={32} />
        درگاه آزمایشی سامان • اطلاعات کارت ذخیره نمی‌شود.
      </div>
    </div>
  );
}
const actions: Record<string, string> = {
  login: "ورود به حساب",
  "user-create": "ایجاد حساب کاربر",
  "user-block": "مسدودسازی کاربر",
  "user-unblock": "رفع مسدودی",
  "user-delete": "انتقال به زباله‌دان",
  "user-restore": "بازیابی کاربر",
  "user-revoke": "پایان نشست‌ها",
  "user-update": "ویرایش اطلاعات کاربر",
  access: "تغییر دسترسی",
  settings: "ویرایش تنظیمات",
  create: "ایجاد منبع",
  update: "ویرایش منبع",
  delete: "حذف منبع",
  restore: "بازیابی منبع",
};
function Activity({ user }: { user: Profile }) {
  const [limit, setLimit] = useState(6);
  return (
    <div className="space-y-4 py-5">
      {!user.events.length && <p>فعالیتی ثبت نشده است.</p>}
      {user.events.slice(0, limit).map(({ action, date: stamp }, i) => {
        const Icon = action === "login" ? TbLogin : TbActivity;
        return (
          <div key={i}>
            {(!i || date(user.events[i - 1]!.date) !== date(stamp)) && (
              <div className="flex gap-4 items-center my-5">
                <strong>{date(stamp)}</strong>
                <span className="grow border-t border-dashed" />
              </div>
            )}
            <div className="flex gap-5 items-center">
              <time dateTime={stamp}>{time(stamp)}</time>
              <div className="grow flex items-center gap-4 p-5 border rounded-2xl">
                <Icon className="text-primary" size={26} />
                <h6>{actions[action] ?? "فعالیت حساب"}</h6>
              </div>
            </div>
          </div>
        );
      })}
      {limit < user.events.length && (
        <div className="text-center">
          <Button onClick={() => setLimit(limit + 6)}>نمایش بیشتر</Button>
        </div>
      )}
    </div>
  );
}
export default function UserDetails({ userId }: { userId: string }) {
  const { data, error, refetch } = useUserDetails(userId);
  const [activity, setActivity] = useState(0);
  return (
    <div className="space-y-5">
      <Link href="/admin/users">بازگشت به کاربران</Link>
      {error ? (
        <p role="alert">
          کاربر یافت نشد یا دریافت اطلاعات انجام نشد.{" "}
          <button onClick={() => refetch()}>تلاش مجدد</button>
        </p>
      ) : !data ? (
        <p>در حال دریافت اطلاعات…</p>
      ) : (
        <div className="grid lg:grid-cols-[minmax(280px,1fr)_minmax(0,1.8fr)] gap-5 items-start">
          <Identity user={data} open={() => setActivity(5)} />
          <Card>
            <div className="flex flex-wrap border-b">
              {[
                "صورتحساب",
                "فعالیت‌ها",
                "باشگاه‌ها",
                "رزروها",
                "نشست‌ها",
                "دسترسی و نقش‌ها",
              ].map((label, i) => (
                <button
                  key={label}
                  aria-pressed={activity === i}
                  className="px-6 py-4 border-b-2 border-transparent font-bold aria-pressed:border-primary aria-pressed:text-emerald-700 dark:aria-pressed:text-primary cursor-pointer"
                  onClick={() => setActivity(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            {activity === 0 ? (
              <Billing user={data} />
            ) : activity === 1 ? (
              <Activity user={data} />
            ) : (
              <Related user={data} tab={activity} />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function Related({ user, tab }: { user: Profile; tab: number }) {
  const can = usePermissions();
  const action = useUserAction();
  const labels = {
    block: "مسدودسازی",
    unblock: "رفع مسدودی",
    delete: "انتقال به زباله‌دان",
    restore: "بازیابی",
    revoke: "خروج از همه نشست‌ها",
  };
  const buttons: import("@repo/api/users/users.dto").UserAction[] = user.deleted
    ? ["restore"]
    : [user.blocked ? "unblock" : "block", "delete", "revoke"];
  return (
    <div className="space-y-4 mt-5">
      {tab === 2 &&
        (user.clubs.length ? (
          <Records
            rows={user.clubs}
            fields={[
              [
                "باشگاه",
                (c) => <Link href={"/admin/businesses/" + c.id}>{c.name}</Link>,
              ],
            ]}
          />
        ) : (
          "باشگاهی ثبت نشده است."
        ))}
      {tab === 3 &&
        (user.bookings.length ? (
          <Records
            rows={user.bookings}
            fields={[
              ["باشگاه", (b) => b.name],
              ["تاریخ", (b) => date(b.date)],
              [
                "مبلغ",
                (b) =>
                  b.cancelled
                    ? "لغو شده"
                    : b.price.toLocaleString("fa-IR") + " تومان",
              ],
            ]}
          />
        ) : (
          "رزروی ثبت نشده است."
        ))}
      {tab === 4 &&
        (user.sessions.length ? (
          <Records
            rows={user.sessions}
            fields={[
              ["پنل", (s) => s.portal],
              ["دستگاه", (s) => s.device],
              ["زمان", (s) => date(s.date)],
            ]}
          />
        ) : (
          "نشست فعالی وجود ندارد."
        ))}
      {tab === 5 && (
        <>
          <UserRoles roles={user.roles} />
          <Link href="/admin/users/roles">درخواست‌های نقش</Link>
          <div className="flex flex-wrap gap-3">
            {!user.roles.includes("admin") &&
              buttons
                .filter((k) =>
                  can(
                    "users." +
                      (k === "unblock" || k === "revoke" ? "block" : k),
                  ),
                )
                .map((k) => (
                  <Button
                    key={k}
                    disabled={action.isPending}
                    onClick={() => {
                      if (confirm(labels[k] + "؟"))
                        action.mutate({ id: user.id, action: k });
                    }}
                  >
                    {labels[k]}
                  </Button>
                ))}
          </div>
          {action.isError && <p role="alert">این عملیات انجام نشد.</p>}
          {action.isSuccess && <p>تغییر ثبت شد.</p>}
        </>
      )}
    </div>
  );
}
