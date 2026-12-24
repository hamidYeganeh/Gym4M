"use client";
import Link from "next/link";
import { useSession } from "@repo/api/auth/auth.hooks";
import {
  useSummary,
  usePhone,
  useLogoutAll,
} from "@repo/api/account/account.hooks";
import { useNotifications } from "@repo/api/notifications/notifications.hooks";
import { PhoneForm } from "@/features/auth/forms/PhoneForm/PhoneForm";
import { OtpForm } from "@/features/auth/forms/OtpForm/OtpForm";
import { useOtpChallenge } from "@/features/auth/hooks/useOtpChallenge";
import { ProfileForm } from "./ProfileForm/ProfileForm";
import { TicketForm } from "./TicketForm/TicketForm";
import { ChangeForm } from "./ChangeForm/ChangeForm";
import { RoleForm } from "./RoleForm/RoleForm";
const panel = "rounded-2xl p-5 space-y-4 border border-gray-400/30";
function Login() {
  const { id, request, resend, seconds, pending, error } =
    useOtpChallenge("account");
  return (
    <section className={panel}>
      <h2>ورود یا ثبت‌نام ورزشکار</h2>
      {id ? (
        <>
          <OtpForm
            role="account"
            key={id}
            challengeId={id}
            resend={resend}
            seconds={seconds}
            resending={pending}
          />
          <a href="/account">اصلاح شماره</a>
        </>
      ) : (
        <PhoneForm onRequest={request} pending={pending} error={error} />
      )}
    </section>
  );
}
function Dashboard({ id, phoneNumber }: { id: string; phoneNumber: string }) {
  const { data, isError } = useSummary(id);
  const inbox = useNotifications(id);
  const phone = usePhone();
  const logout = useLogoutAll();
  if (!data)
    return <p>{isError ? "دریافت اطلاعات ناموفق بود" : "در حال دریافت…"}</p>;
  return (
    <>
      <section className={panel}>
        <h2>
          حساب من · <bdi>{phoneNumber}</bdi>
        </h2>
        <p>
          نام برای شناسایی شما و شهر برای نمایش گزینه‌های نزدیک استفاده می‌شود.
        </p>
        <ProfileForm id={id} initial={data} />
      </section>
      <details className={panel}>
        <summary>درخواست نقش</summary>
        <RoleForm phoneNumber={phoneNumber} />
      </details>
      <section className={panel}>
        <h3>اعلان‌ها</h3>
        {inbox.data?.map((x) => (
          <p key={x.id}>{x.message}</p>
        ))}
        {!inbox.data?.length && "اعلانی ندارید."}
      </section>
      <details className={panel}>
        <summary>نشست‌های فعال ({data.sessions.length})</summary>
        {data.sessions.map((s, i) => (
          <p key={i} className="break-all">
            {s.audience} · {s.device || "دستگاه نامشخص"} ·{" "}
            {new Date(s.created_at).toLocaleString("fa-IR")}
          </p>
        ))}
        <button
          className="text-red-500"
          onClick={() =>
            logout.mutate(undefined, {
              onSuccess: () => window.location.replace("/account"),
            })
          }
        >
          خروج از همه دستگاه‌ها
        </button>
        {logout.isError && "خروج ناموفق بود"}
      </details>
      <details className={panel}>
        <summary>تغییر شماره</summary>
        <p>
          شماره جدید را وارد کنید. برای هر دو شماره کد ارسال می‌شود. ابتدا باید
          درخواست‌های نقش باز تعیین تکلیف شوند.
        </p>
        {phone.data ? (
          <>
            <ChangeForm id={phone.data.id} />
            <button onClick={() => phone.reset()}>شروع دوباره</button>
          </>
        ) : (
          <PhoneForm
            onRequest={(v) => phone.mutate(v)}
            pending={phone.isPending}
            error={phone.error}
          />
        )}
      </details>
      <details className={panel}>
        <summary>درخواست‌های حساب</summary>
        <p>
          درخواست‌ها را مدیر بررسی می‌کند. ثبت درخواست حذف، حساب را فوراً پاک
          نمی‌کند.
        </p>
        <TicketForm id={id} />
        {data.requests.map((t) => (
          <p key={t.id}>
            {t.details} ·{" "}
            {
              {
                pending: "در انتظار",
                completed: "رسیدگی شد",
                rejected: "رد شد",
              }[t.status]
            }{" "}
            {t.response}
          </p>
        ))}
      </details>
    </>
  );
}
export default function Account() {
  const session = useSession("account");
  return (
    <main className="account-space mx-auto w-full max-w-xl p-6 space-y-5">
      <Link href="/" className="font-bold text-primary">
        جیم‌فورمی
      </Link>
      {session.isPending ? (
        "در حال بررسی…"
      ) : session.data ? (
        <Dashboard {...session.data.user} />
      ) : (
        <Login />
      )}
    </main>
  );
}
