"use client";
import Link from "next/link";
import { useCommunity } from "@repo/api/community/community.hooks";
import { Press } from "@/components/press";
import { number, day } from "./utils";
import { Failure } from "./shared";
const states: Record<string, string> = {
  paid: "پرداخت شده",
  settled: "تسویه شده",
  pending: "در انتظار پرداخت",
  refunded: "بازپرداخت شده",
  refund_due: "در انتظار بازپرداخت",
  review: "در بررسی",
  expired: "منقضی",
  cancelled: "لغو شده",
};
export function Membership({ user }: { user: string }) {
  const { view, submit } = useCommunity("account", user);
  if (view.isError) return <Failure retry={view.refetch} />;
  if (!view.data) return <p>در حال دریافت…</p>;
  const {
    wallet = [],
    orders = [],
    plans = [],
    passes = [],
    cases = [],
  } = view.data;
  return (
    <div className="membership">
      <details>
        <summary>
          کیف پول • {number(wallet.reduce((n, r) => n + r.amount, 0))} تومان
        </summary>
        {wallet.map((r) => (
          <p key={r.id}>
            {day(r.created_at)} • {number(r.amount)} تومان
          </p>
        ))}
        {!wallet.length && "تراکنشی ثبت نشده است."}
      </details>
      <details>
        <summary>پرداخت‌ها و فاکتورها</summary>
        {orders.map((o) => (
          <article className="surface receipt" key={o.id}>
            <b>
              {o.name} • سفارش {o.id}
            </b>
            <p>
              {day(o.starts)} • {number(Number(o.amount) / 10)} تومان
            </p>
            <p>
              {states[o.state]} •{" "}
              {o.channel === "wallet" ? "کیف پول" : "درگاه بانکی"}
            </p>
            <small>مرجع {o.reference || "—"}</small>
            {["paid", "settled", "refunded", "refund_due"].includes(
              o.state,
            ) && (
              <Press
                onClick={(e) => {
                  const el = e.currentTarget.closest("article");
                  el?.classList.add("printing");
                  window.print();
                  el?.classList.remove("printing");
                }}
              >
                چاپ رسید
              </Press>
            )}
          </article>
        ))}
        {!orders.length && "پرداختی ثبت نشده است."}
      </details>
      <details>
        <summary>اشتراک‌ها و بسته‌ها</summary>
        {passes.map((p) => (
          <p key={p.id}>
            {p.name} • {p.label} •{" "}
            {p.remaining == null ? "نامحدود" : number(p.remaining) + " جلسه"} تا{" "}
            {day(p.expires)}
          </p>
        ))}
        {!passes.length && "اشتراک فعال ندارید."}
      </details>
      <details>
        <summary>برنامه‌های مربی</summary>
        {plans.map((p) => (
          <article key={p.id}>
            <b>
              {p.name} • {day(p.created_at)}
            </b>
            <p className="whitespace-pre-line">{p.body}</p>
          </article>
        ))}
        {!plans.length && "برنامه‌ای ثبت نشده است."}
      </details>
      <details>
        <summary>پشتیبانی و گزارش مشکل</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              d = new FormData(form);
            submit.mutate(
              {
                action: "ticket",
                kind: String(d.get("kind")),
                body: String(d.get("body")),
              },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <select aria-label="موضوع" name="kind">
            <option value="support">پشتیبانی</option>
            <option value="payment">اختلاف مالی</option>
            <option value="abuse">گزارش تخلف</option>
          </select>
          <textarea
            placeholder="شرح مشکل و در صورت نیاز شناسه سفارش"
            required
            minLength={2}
            maxLength={1500}
            name="body"
          />
          <Press disabled={submit.isPending} className="green">
            ثبت درخواست
          </Press>
        </form>
        {submit.isError && <p role="alert">ثبت نشد. دوباره تلاش کنید.</p>}
        {cases.map((c) => (
          <article key={c.id}>
            <b>{c.body}</b>
            <p>{c.reply || "منتظر پاسخ"}</p>
          </article>
        ))}
      </details>
    </div>
  );
}
export function Reviews({ club }: { club: string }) {
  const { view } = useCommunity("discovery", "", club);
  const reviews = view.data?.reviews ?? [];
  return (
    <section className="surface">
      <h2>تجربه ورزشکاران</h2>
      {view.isError ? (
        <Failure retry={view.refetch} />
      ) : reviews.length ? (
        reviews.map((r) => (
          <article key={r.id}>
            <b>★ {number(r.stars)} از ۵</b>
            <p>{r.body}</p>
            {r.reply && <blockquote>پاسخ باشگاه • {r.reply}</blockquote>}
          </article>
        ))
      ) : (
        <p>اولین نظر را بعد از پذیرش در بخش رزروهای من بنویسید.</p>
      )}
    </section>
  );
}
export function Banners() {
  const { view } = useCommunity("discovery", "");
  return view.data?.banners?.map((b) => (
    <article className="surface" key={b.id}>
      <b>{b.title}</b>
      <p className="line-clamp-2">{b.body}</p>
      <Link href={"/discovery/news/" + b.id}>ادامه مطلب ←</Link>
    </article>
  ));
}
