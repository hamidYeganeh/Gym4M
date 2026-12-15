"use client";
import { CoachForm } from "./CoachForm/CoachForm";
import { AssignForm } from "./AssignForm/AssignForm";
import { PassForm } from "./PassForm/PassForm";
import { OfferForm } from "./OfferForm/OfferForm";
import { CampaignForm } from "./CampaignForm/CampaignForm";
import { ReplyForm } from "./ReplyForm/ReplyForm";
import { TicketForm } from "./TicketForm/TicketForm";
import { AnswerForm } from "./AnswerForm/AnswerForm";
import { TermsForm } from "./TermsForm/TermsForm";
import { CreditForm } from "./CreditForm/CreditForm";
import { CloseForm } from "./CloseForm/CloseForm";
import { PriceForm } from "./PriceForm/PriceForm";
import { PublishForm } from "./PublishForm/PublishForm";
import { useState } from "react";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useCommunity } from "@repo/api/community/community.hooks";
import type { Action } from "@repo/api/community/community.dto";
import { inputClass } from "./FormShell";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { date } from "../businesses/labels";
const topics = {
  support: "پشتیبانی",
  payment: "اختلاف مالی",
  abuse: "گزارش تخلف",
};
const labels: Record<string, string> = {
  access: "دسترسی کارکنان",
  members: "اعضا و اشتراک‌ها",
  team: "مربیان",
  calendar: "تعطیلی و قیمت",
  tickets: "درخواست‌ها",
  reviews: "نظرات",
  discount: "تخفیف‌ها",
  terms: "قراردادها",
  content: "محتوا",
  credit: "اعتبار کیف پول",
};
const n = (v: number) => v.toLocaleString("fa-IR");
export default function Services({ portal }: { portal: "admin" | "business" }) {
  const admin = portal === "admin";
  const user = useSession(portal).data?.user.id ?? "";
  const [id, choose] = useState("");
  const { view, submit } = useCommunity(portal, user, id || undefined);
  const [section, select] = useState(admin ? "tickets" : "members");
  const d = view.data;
  if (view.isError)
    return (
      <Card>
        <p role="alert">
          دریافت اطلاعات ممکن نشد. سطح دسترسی خود را بررسی کنید.
        </p>
        <Button onClick={() => view.refetch()}>تلاش مجدد</Button>
      </Card>
    );
  if (!d) return <p>در حال دریافت…</p>;
  const club = id || d.clubs?.[0]?.id;
  const save = (body: Action) => {
    if (
      [
        "grant",
        "credit",
        "pass",
        "price",
        "terms",
        "remove",
        "moderate",
        "archive",
        "disable",
        "close",
      ].includes(body.action) &&
      !confirm("تغییرات ثبت شود؟")
    )
      return;
    submit.mutate(body);
  };
  const props = { save, busy: submit.isPending, club };
  const metric = d.metrics?.[0];
  const tabs = admin
    ? (d.allowed ?? [])
    : [
        "members",
        "team",
        "calendar",
        "discount",
        "reviews",
        "terms",
        "tickets",
      ];
  const tab = tabs.includes(section) ? section : tabs[0];
  if (!tab) return <p>دسترسی به خدمات فعال نیست.</p>;
  const offers = d.offers ?? [],
    clubs = d.clubs ?? [];
  return (
    <main className="space-y-5 min-w-0" dir="rtl">
      <header className="flex flex-wrap justify-between gap-4">
        <h3>{admin ? "مدیریت خدمات" : "خدمات باشگاه"}</h3>
        {(!admin || tab === "terms") && clubs.length > 0 && (
          <select
            className={inputClass + " sm:max-w-xs"}
            aria-label="باشگاه"
            value={club}
            onChange={(e) => {
              choose(e.target.value);
              submit.reset();
            }}
          >
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </header>
      {metric && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ["مشتری", metric.customers],
            ["رزرو", metric.total],
            ["پذیرش", metric.visits],
            ["لغو", metric.cancelled],
          ].map(([title, v]) => (
            <Card key={title}>
              {title}
              <h4>{n(Number(v))}</h4>
            </Card>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {tabs.map((k) => (
          <Button
            key={k}
            size="sm"
            variant={tab === k ? "solid" : "default"}
            onClick={() => {
              select(k);
              submit.reset();
            }}
          >
            {labels[k]}
          </Button>
        ))}
      </div>
      {submit.isError && (
        <p role="alert" className="text-red-500">
          عملیات انجام نشد. اطلاعات، دسترسی یا موارد تکراری را بررسی کنید.
        </p>
      )}
      {submit.isSuccess && (
        <p role="status" className="text-emerald-500">
          ثبت شد • {n(submit.data.affected)} مورد
        </p>
      )}
      <Card
        key={
          club +
          ":" +
          tab +
          ":" +
          submit.data?.affected +
          ":" +
          submit.isSuccess
        }
      >
        <h5 className="mb-3">{labels[tab]}</h5>
        {!club && (!admin || tab === "terms") && tab !== "tickets" ? (
          <p>
            ابتدا یک باشگاه ثبت کنید. مدیریت خدمات به مالک باشگاه اختصاص دارد.
          </p>
        ) : (
          <>
            {tab === "access" && (
              <>
                {d.staff?.map((s) => (
                  <article key={s.id} className="py-4 border-t">
                    <b>
                      {s.name} • {s.profile}
                    </b>
                    <p>دسترسی‌های بخش خدمات</p>
                    <div className="flex flex-wrap gap-2">
                      {tabs
                        .filter((k) => k !== "access")
                        .map((k) => {
                          const scopes =
                            s.scopes ??
                            (
                              {
                                admin: [
                                  "tickets",
                                  "reviews",
                                  "content",
                                  "discount",
                                ],
                                finance: ["terms", "credit"],
                                support: ["tickets"],
                                moderator: ["reviews"],
                                content: ["content"],
                              } as Record<string, string[]>
                            )[s.profile] ??
                            [];
                          const on = scopes.includes(k);
                          return (
                            <Button
                              key={k}
                              size="sm"
                              variant={on ? "solid" : "default"}
                              disabled={props.busy}
                              onClick={() =>
                                save({
                                  action: "grant",
                                  id: s.id,
                                  scopes: on
                                    ? scopes.filter((a) => a !== k)
                                    : [...scopes, k],
                                })
                              }
                            >
                              {labels[k]} {on ? "✓" : "+"}
                            </Button>
                          );
                        })}
                    </div>
                  </article>
                ))}
                {!d.staff?.length &&
                  "کارمند فعالی برای تنظیم دسترسی وجود ندارد."}
              </>
            )}
            {tab === "members" && (
              <>
                <p>
                  پس از دریافت وجه حضوری برای عضو ثبت‌نام‌شده بسته صادر کنید.
                  برای اشتراک ۳۰ روزه با جلسات نامحدود، تعداد را صفر وارد کنید.
                </p>
                <PassForm {...props} />
                <h6>مشتریان به ترتیب مراجعه</h6>
                {d.members?.map((m) => (
                  <p className="py-3 border-b" key={m.id}>
                    {m.name} • {n(m.visits)} مراجعه •{" "}
                    {m.last ? date(m.last) : "بدون پذیرش"}
                  </p>
                ))}
                {!d.members?.length && <p>هنوز عضوی ندارید.</p>}
                <h6 className="mt-5">بسته‌های صادرشده</h6>
                {d.passes?.map((p) => (
                  <p key={p.id}>
                    {p.name} • {p.label} •{" "}
                    {p.remaining == null ? "نامحدود" : n(p.remaining) + " جلسه"}{" "}
                    • تا {date(p.expires)}
                  </p>
                ))}
              </>
            )}
            {tab === "team" && (
              <>
                <p>شماره حسابی را وارد کنید که نقش مربی دارد.</p>
                <CoachForm {...props} />
                {d.coaches?.map((c) => (
                  <div
                    className="flex items-center justify-between gap-3 py-2"
                    key={c.id}
                  >
                    {c.name}
                    <Button
                      size="sm"
                      onClick={() =>
                        save({ action: "remove", club: club!, id: c.id })
                      }
                    >
                      قطع همکاری
                    </Button>
                  </div>
                ))}
                {d.coaches?.length ? (
                  <AssignForm
                    {...props}
                    options={{
                      coach: d.coaches.map((c) => ({
                        label: c.name,
                        value: c.id,
                      })),
                      id: (d.slots ?? []).map((s) => ({
                        value: s.id,
                        label:
                          date(s.starts) +
                          " • " +
                          (d.coaches?.find((c) => c.id === s.coach)?.name ??
                            "بدون مربی"),
                      })),
                    }}
                  />
                ) : (
                  <p>مربی به باشگاه اضافه نشده است.</p>
                )}
              </>
            )}
            {tab === "calendar" && (
              <>
                <p>
                  قیمت برای تمام سانس‌های آینده در ساعت انتخابی تهران که سابقه
                  رزرو ندارند تغییر می‌کند.
                </p>
                <PriceForm {...props} />
                <p>
                  برای تعطیلی یک روز، ابتدا سانس‌های آن را بررسی و لغو کنید.
                </p>
                <CloseForm {...props} />
                {d.closures?.map((c) => (
                  <Button
                    key={c.day}
                    onClick={() =>
                      save({ action: "open", club: club!, day: c.day })
                    }
                  >
                    {c.day} • بازگشایی
                  </Button>
                ))}
              </>
            )}
            {tab === "tickets" && (
              <>
                {!admin && (
                  <TicketForm
                    {...props}
                    options={{
                      kind: Object.entries(topics).map(([value, label]) => ({
                        value,
                        label,
                      })),
                    }}
                  />
                )}
                {d.cases?.map((c) => (
                  <article key={c.id} className="py-4 border-t break-words">
                    <b>
                      {c.name} • {topics[c.kind as keyof typeof topics]}
                    </b>
                    <p>{c.body}</p>
                    {c.closed ? (
                      <p>پاسخ • {c.reply}</p>
                    ) : admin ? (
                      <AnswerForm {...props} target={c.id} />
                    ) : (
                      <small>منتظر پاسخ</small>
                    )}
                  </article>
                ))}
                {!d.cases?.length && "درخواستی ثبت نشده است."}
              </>
            )}
            {tab === "reviews" && (
              <>
                {d.reviews?.map((r) => (
                  <article key={r.id} className="py-4 border-t break-words">
                    <b>
                      {r.name} ★ {n(r.stars)}
                    </b>
                    <p>{r.body}</p>
                    <p>{r.reply}</p>
                    {admin ? (
                      <Button
                        onClick={() =>
                          save({
                            action: "moderate",
                            id: r.id,
                            hidden: !r.hidden,
                          })
                        }
                      >
                        {r.hidden ? "انتشار دوباره" : "پنهان کردن"}
                      </Button>
                    ) : (
                      <ReplyForm {...props} target={r.id} />
                    )}
                  </article>
                ))}
                {!d.reviews?.length && "نظری ثبت نشده است."}
              </>
            )}
            {tab === "discount" && (
              <>
                {admin ? <CampaignForm {...props} /> : <OfferForm {...props} />}
                {offers.map((o) => (
                  <div
                    className="flex flex-wrap justify-between items-center py-3 border-t"
                    key={o.id}
                  >
                    <p>
                      {o.code} • {n(o.percent)}٪ • تا {date(o.expires)} •{" "}
                      {clubs.find((c) => c.id === o.club)?.name ?? "سراسری"}
                    </p>
                    <Button
                      onClick={() =>
                        save({
                          action: "disable",
                          id: o.id,
                          ...(!admin && { club: club! }),
                        })
                      }
                    >
                      توقف
                    </Button>
                  </div>
                ))}
              </>
            )}
            {tab === "terms" && (
              <>
                {d.terms
                  ?.filter((t) => t.club === club)
                  .map((t) => (
                    <article key={t.club}>
                      <p className="whitespace-pre-wrap break-words">
                        {t.contract}
                      </p>
                      <p>
                        کمیسیون {n(t.commission / 100)}٪ • مهلت لغو{" "}
                        {n(t.cutoff)} دقیقه
                      </p>
                    </article>
                  ))}
                {!d.terms?.some((t) => t.club === club) && (
                  <p>قرارداد اختصاصی ثبت نشده است.</p>
                )}
                {admin && <TermsForm {...props} />}
              </>
            )}
            {tab === "credit" && (
              <>
                <p>
                  فقط پس از بررسی سند دریافت وجه ثبت کنید. مبلغ به موجودی قابل
                  خرج ورزشکار افزوده می‌شود.
                </p>
                <CreditForm {...props} />
              </>
            )}
            {tab === "content" && (
              <>
                <PublishForm {...props} />
                {d.banners?.map((b) => (
                  <article className="py-4 border-t break-words" key={b.id}>
                    <b>{b.title}</b>
                    <p>{b.body}</p>
                    <details className="my-3">
                      <summary className="cursor-pointer">ویرایش صفحه</summary>
                      <PublishForm
                        {...props}
                        target={b.id}
                        initial={{ title: b.title, body: b.body }}
                      />
                    </details>
                    <Button
                      onClick={() => save({ action: "archive", id: b.id })}
                    >
                      حذف از صفحه اصلی
                    </Button>
                  </article>
                ))}
              </>
            )}
          </>
        )}
      </Card>
    </main>
  );
}
