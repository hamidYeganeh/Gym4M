"use client";
import { Membership } from "./membership";
import { useCommunity } from "@repo/api/community/community.hooks";
import { Press } from "@/components/press";
import { QRCodeSVG } from "qrcode.react";
import { useNotifications } from "@repo/api/notifications/notifications.hooks";
import { useState } from "react";
import {
  useSession,
  useChallenge,
  useAuthenticate,
  useLogout,
} from "@repo/api/auth/auth.hooks";
import { useReservations } from "@repo/api/discovery/discovery.hooks";
import { useCheckout } from "@repo/api/payments/payments.hooks";
import { day, time, price } from "./utils";
import { Failure } from "./shared";
function Login() {
  const challenge = useChallenge("account", "otp"),
    login = useAuthenticate("account");
  const code = !!challenge.data;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const value = String(new FormData(e.currentTarget).get("value"))
          .trim()
          .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15));
        if (challenge.data)
          login.mutate({
            action: "otp/confirm",
            payload: { ...challenge.data, code: value },
          });
        else challenge.mutate({ phoneNumber: value });
      }}
    >
      <label>
        {code ? "کد پیامک‌شده" : "برای رزرو وارد حساب خود شوید"}
        <input
          key={String(code)}
          required
          inputMode="numeric"
          name="value"
          pattern={
            code ? "[0-9۰-۹٠-٩]{6}" : "[0\u06f0\u0660][9۹٩][0-9۰-۹٠-٩]{9}"
          }
          autoComplete={code ? "one-time-code" : "tel"}
          placeholder={code ? "کد ۶ رقمی" : "شماره موبایل"}
        />
      </label>
      {(login.isError || challenge.isError) && (
        <p role="alert">ورود انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.</p>
      )}
      <button
        disabled={challenge.isPending || login.isPending}
        className="green"
      >
        {code ? "ورود" : "دریافت کد"}
      </button>
      {code && (
        <button
          type="button"
          onClick={() => {
            challenge.reset();
            login.reset();
          }}
        >
          تغییر شماره یا ارسال مجدد
        </button>
      )}
    </form>
  );
}
function Pay({ id }: { id: string }) {
  const checkout = useCheckout();
  return checkout.data?.method === "GET" ? (
    <a className="green" href={checkout.data.url}>
      ادامه به زرین‌پال
    </a>
  ) : checkout.data ? (
    <form
      action={checkout.data.url}
      method="post"
      target="_blank"
      rel="noopener"
    >
      {Object.entries(checkout.data.fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button className="green">ادامه به درگاه سامان</button>
    </form>
  ) : (
    <>
      <button
        className="green"
        disabled={checkout.isPending}
        onClick={() => checkout.mutate(id)}
      >
        پرداخت
      </button>
      {checkout.isError && <p>اتصال به درگاه ممکن نشد.</p>}
    </>
  );
}
function Bookings({ id }: { id: string }) {
  const { submit, view } = useCommunity("account", id);
  const { bookings, cancel } = useReservations(id);
  return bookings.isError ? (
    <Failure retry={bookings.refetch} />
  ) : bookings.isPending ? (
    "در حال دریافت…"
  ) : bookings.data.length ? (
    <>
      {" "}
      <button disabled={bookings.isFetching} onClick={() => bookings.refetch()}>
        به‌روزرسانی رزروها
      </button>
      {submit.isError && (
        <p role="alert">درخواست انجام نشد. وضعیت رزرو را بررسی کنید.</p>
      )}
      {bookings.data.map((b) => (
        <section key={b.id}>
          <b>{b.name}</b>
          <p>
            {day(b.starts)} · {time(b.starts)} · {price(b.price)}
          </p>
          {b.payment === "refund_due" ? (
            "در انتظار بازپرداخت"
          ) : b.payment === "refunded" ? (
            "مبلغ بازپرداخت شد"
          ) : b.admitted ? (
            <details>
              <summary>پذیرش انجام شد • ثبت نظر</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  submit.mutate({
                    action: "review",
                    club: b.club,
                    stars: Number(data.get("stars")),
                    body: String(data.get("body")),
                  });
                }}
              >
                <select name="stars" aria-label="امتیاز">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {"★".repeat(n)}
                    </option>
                  ))}
                </select>
                <textarea
                  name="body"
                  required
                  minLength={2}
                  maxLength={1500}
                  placeholder="تجربه شما از باشگاه"
                />
                <Press disabled={submit.isPending} className="green">
                  ثبت نظر
                </Press>
                {submit.isSuccess &&
                  submit.variables.action === "review" &&
                  submit.variables.club === b.club &&
                  "نظر ثبت شد"}
              </form>
            </details>
          ) : b.cancelled ? (
            "لغو یا منقضی شده"
          ) : b.payment === "pending" ? (
            <>
              مهلت پرداخت تا {b.expires && time(b.expires)}
              <Pay id={b.id} />
              {(view.data?.wallet ?? []).reduce((n, w) => n + w.amount, 0) >=
                b.price && (
                <Press
                  disabled={submit.isPending}
                  onClick={() => {
                    if (
                      confirm("مبلغ " + price(b.price) + " از کیف پول کسر شود؟")
                    )
                      submit.mutate({ action: "wallet", id: b.id });
                  }}
                >
                  پرداخت از کیف پول
                </Press>
              )}
            </>
          ) : ["paid", "free", "legacy", "settled"].includes(b.payment) ? (
            b.ticket ? (
              <details>
                <summary>نمایش بلیت ورود</summary>
                <QRCodeSVG value={b.ticket} marginSize={4} size={192} />
                <p dir="ltr" style={{ overflowWrap: "anywhere" }}>
                  {b.ticket}
                </p>
                <small>این بلیت یک‌بارمصرف را فقط به پذیرش نشان دهید.</small>
              </details>
            ) : (
              "سانس پایان یافته است"
            )
          ) : (
            "در حال بررسی"
          )}{" "}
          {b.cutoff > 0 && !b.cancelled && (
            <small>
              مهلت لغو تا {b.cutoff.toLocaleString("fa-IR")} دقیقه پیش از شروع
            </small>
          )}
          {b.cancellable && (
            <button
              disabled={cancel.isPending}
              onClick={() => {
                if (
                  confirm(
                    "رزرو لغو شود؟ بازپرداخت رزرو آنلاین پس از بررسی مالی انجام می‌شود.",
                  )
                )
                  cancel.mutate(b.id);
              }}
            >
              لغو رزرو
            </button>
          )}{" "}
          {cancel.isError && cancel.variables === b.id && (
            <p role="alert">لغو انجام نشد. وضعیت رزرو را به‌روز کنید.</p>
          )}
        </section>
      ))}
    </>
  ) : (
    "هنوز رزروی ندارید."
  );
}
function Inbox({ user }: { user: string }) {
  const inbox = useNotifications(user);
  return (
    <section>
      <h2>اعلان‌ها</h2>
      {inbox.isPending ? (
        "در حال دریافت…"
      ) : inbox.isError ? (
        <Failure retry={inbox.refetch} />
      ) : inbox.data.length ? (
        inbox.data.map((item) => (
          <article key={item.id}>
            <p>{item.message}</p>
            <small>
              {day(item.createdAt)} · {time(item.createdAt)}
            </small>
          </article>
        ))
      ) : (
        "پیام جدیدی ندارید."
      )}
    </section>
  );
}
export function Account({ view }: { view: string }) {
  const session = useSession("account"),
    logout = useLogout("account"),
    [signedOut, setSignedOut] = useState(false);
  if (session.isPending) return "در حال بررسی…";
  if (!session.data)
    return (
      <>
        {signedOut && <p>از حساب خارج شدید.</p>}
        <Login />
      </>
    );
  const { user } = session.data;
  return view === "رزروهای من" ? (
    <Bookings id={user.id} />
  ) : (
    <>
      <b>
        {user.firstname} {user.lastname}
      </b>
      <p>{user.phoneNumber}</p>
      <Membership user={user.id} />
      <Inbox user={user.id} />
      <button
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, { onSuccess: () => setSignedOut(true) })
        }
      >
        خروج از حساب
      </button>
    </>
  );
}
