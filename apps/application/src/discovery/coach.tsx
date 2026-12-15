"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  FiArrowRight,
  FiCalendar,
  FiUsers,
  FiClipboard,
  FiClock,
  FiActivity,
} from "react-icons/fi";
import { useCommunity } from "@repo/api/community/community.hooks";
import { useSession } from "@repo/api/auth/auth.hooks";
import { day, time, number } from "./utils";
import { Failure, useShell } from "./shared";
import { Press } from "@/components/press";
const links = [
  ["today", "برنامه من", FiCalendar],
  ["students", "شاگردان", FiUsers],
  ["plans", "تمرین‌ها", FiClipboard],
] as const;
export function Coach() {
  const params = useSearchParams();
  const { section } = useParams<{ section: string }>();
  const session = useSession("account"),
    user = session.data?.user;
  const { open } = useShell();
  const allowed = user?.roles.includes("coach");
  const { view, submit } = useCommunity(
    "coach",
    allowed && user ? user.id : "",
  );
  const { slots = [], members = [], plans = [], clubs = [] } = view.data ?? {};
  return (
    <section className="panel studio">
      <header>
        <Link href="/discovery">
          <FiArrowRight /> ورزشکار
        </Link>
        <strong>فضای مربی</strong>
      </header>
      {session.isPending ? (
        "در حال بررسی…"
      ) : !allowed ? (
        <div className="surface">
          <FiActivity />
          <h1>مربی Gym4Me</h1>
          <p>
            {user
              ? "برای مدیریت شاگردان باید نقش مربی برای حسابتان فعال شود."
              : "برای دیدن برنامه کلاس‌ها و شاگردان وارد شوید."}
          </p>
          <Press className="green" onClick={() => open("حساب من")}>
            {user ? "حساب من" : "ورود مربی"}
          </Press>
        </div>
      ) : view.isError ? (
        <Failure retry={view.refetch} />
      ) : view.isPending ? (
        "دریافت برنامه…"
      ) : (
        <>
          <div className="coach-banner">
            <span>خوش آمدی، {user?.firstname}</span>
            <h1>{number(slots.length)} سانس پیش رو</h1>
            <p>
              {number(clubs.length)} باشگاه • {number(members.length)} شاگرد
            </p>
          </div>
          <div className="switcher">
            {links.map(([key, name, Icon]) => (
              <Link
                key={key}
                href={"/discovery/coach/" + key}
                aria-current={section === key ? "page" : undefined}
              >
                <Icon />
                {name}
              </Link>
            ))}
          </div>
          {section === "students" ? (
            <>
              <h2>شاگردان کلاس‌ها</h2>
              {members.map((m) => (
                <article className="surface" key={m.club + m.id}>
                  <b>{m.name}</b>
                  <p>{clubs.find((c) => c.id === m.club)?.name}</p>
                  <Link
                    href={
                      "/discovery/coach/plans?member=" +
                      m.id +
                      "&club=" +
                      m.club
                    }
                  >
                    نوشتن برنامه ←
                  </Link>
                </article>
              ))}
              {!members.length && (
                <p>با ثبت اولین رزرو قطعی، شاگرد اینجا نمایش داده می‌شود.</p>
              )}
            </>
          ) : section === "plans" ? (
            <>
              <h2>برنامه تمرینی</h2>
              {members.length > 0 && (
                <form
                  className="surface"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const data = new FormData(form);
                    const [club, member] = String(data.get("athlete")).split(
                      ":",
                    );
                    submit.mutate(
                      {
                        action: "plan",
                        club,
                        member,
                        body: String(data.get("plan")),
                      },
                      { onSuccess: () => form.reset() },
                    );
                  }}
                >
                  <select
                    aria-label="شاگرد"
                    name="athlete"
                    defaultValue={
                      params.get("club") + ":" + params.get("member")
                    }
                  >
                    {members.map((m) => (
                      <option key={m.club + m.id} value={m.club + ":" + m.id}>
                        {m.name} • {clubs.find((c) => c.id === m.club)?.name}
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="plan"
                    placeholder="حرکت‌ها، تعداد ست و زمان استراحت"
                    required
                    minLength={2}
                    maxLength={1500}
                  />
                  <Press className="green" disabled={submit.isPending}>
                    ثبت برنامه برای شاگرد
                  </Press>
                  {submit.isError && (
                    <p role="alert">ثبت نشد. دسترسی به شاگرد را بررسی کنید.</p>
                  )}
                  {submit.isSuccess && <p role="status">برنامه ثبت شد.</p>}
                </form>
              )}
              {plans.map((p) => (
                <article className="surface" key={p.id}>
                  <b>
                    {p.name} • {day(p.created_at)}
                  </b>
                  <p className="whitespace-pre-line">{p.body}</p>
                </article>
              ))}
              {!plans.length && <p>هنوز برنامه‌ای ثبت نشده است.</p>}
            </>
          ) : (
            <>
              <h2>تقویم کلاس‌ها</h2>
              {slots.map((s) => (
                <article className="surface" key={s.id}>
                  <header>
                    <b>{s.name}</b>
                    <span>{day(s.starts)}</span>
                  </header>
                  <p>
                    <FiClock /> {time(s.starts)} تا {time(s.ends)} •{" "}
                    {number(s.booked)} نفر از {number(s.capacity)}
                  </p>
                  <progress value={s.booked} max={s.capacity} />
                </article>
              ))}
              {!slots.length && (
                <p>
                  پس از تخصیص سانس توسط باشگاه، برنامه اینجا نمایش داده می‌شود.
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
