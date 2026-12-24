"use client";
import { ServiceState } from "./FormShell";
import Records from "@/components/shared/Records";
import { Icon } from "@repo/icons";
import { Insights, Metrics, localDay } from "../portal/Insights";
import KitSelect from "@/components/shared/KitSelect";
import DataTable from "@/components/shared/DataTable";
import { usePagedList, useRouteValue } from "../portal/ListTools";
import { CoachForm } from "./CoachForm/CoachForm";
import { AssignForm } from "./AssignForm/AssignForm";
import { PassForm } from "./PassForm/PassForm";
import { OfferForm } from "./OfferForm/OfferForm";
import { Reviews, Offers } from "./Management";
import Input from "@repo/ui/kit/Input";
import { ReplyForm } from "./ReplyForm/ReplyForm";
import { TicketForm } from "./TicketForm/TicketForm";
import { AnswerForm } from "./AnswerForm/AnswerForm";
import { TermsForm } from "./TermsForm/TermsForm";
import { CloseForm } from "./CloseForm/CloseForm";
import { PriceForm } from "./PriceForm/PriceForm";
import { useParams } from "next/navigation";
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
export default function Services({
  portal,
  reviewClub,
}: {
  reviewClub?: string;
  portal: "admin" | "business";
}) {
  const admin = portal === "admin";
  const user = useSession(portal).data?.user.id ?? "";
  const [id, choose] = useRouteValue<string>("club", "");
  const { view, submit } = useCommunity(
    portal,
    user,
    reviewClub || id || undefined,
  );
  const section = useParams<{ section?: string }>().section;
  const d = view.data;
  const [query, search] = useRouteValue<string>("find", "");
  const [ticketStatus, setTicketStatus] = useRouteValue<string>(
    "ticketStatus",
    "",
  );
  const matches = (...parts: unknown[]) =>
    parts.join(" ").toLowerCase().includes(query.trim().toLowerCase());

  const contracts = usePagedList(
    (d?.clubs ?? []).filter((r) => matches(r.name)),
    (r) => r.name,
    "contracts",
  );
  const staffList = usePagedList(
    (d?.staff ?? []).filter((r) => matches(r.name, r.profile)),
    (row) => row.name ?? "",
    "staff",
  );
  const membersList = usePagedList(
    d?.members ?? [],
    (row) => row.name ?? "",
    "members",
  );
  const passesList = usePagedList(
    d?.passes ?? [],
    (row) => row.name ?? "",
    "passes",
  );
  const coachesList = usePagedList(
    d?.coaches ?? [],
    (row) => row.name ?? "",
    "coaches",
  );
  const closuresList = usePagedList(
    d?.closures ?? [],
    (row) => row.day,
    "closures",
  );
  const [caseId, focusCase] = useRouteValue<string>("case", "");
  const casesList = usePagedList(
    (d?.cases ?? []).filter(
      (c) =>
        (!caseId || c.id === caseId) &&
        matches(c.name, c.body, c.id) &&
        (!ticketStatus || ticketStatus === (c.closed ? "closed" : "open")),
    ),
    (row) => row.name ?? "",
    "cases",
  );
  const reviewsList = usePagedList(
    d?.reviews ?? [],
    (row) => row.name ?? "",
    "reviews",
  );
  const offersList = usePagedList(d?.offers ?? [], (row) => row.code, "offers");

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
  const club = reviewClub || id || d.clubs?.[0]?.id;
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
  const currentTerm = d.terms?.find((t) => t.club === club);
  const props = { save, busy: submit.isPending, club };
  const metric = d.metrics?.[0];
  const tabs = (
    admin
      ? (d.allowed ?? [])
      : [
          "members",
          "team",
          "calendar",
          "discount",
          "reviews",
          "terms",
          "tickets",
        ]
  ).filter((k) => !["reviews", "content", "credit"].includes(k));
  if (reviewClub && admin)
    return (
      <Reviews
        data={{
          ...d,
          reviews: d.reviews?.filter((r) => r.club === reviewClub),
        }}
        save={save}
        busy={submit.isPending}
        failed={submit.isError}
      />
    );
  const tab = reviewClub
    ? "reviews"
    : section
      ? tabs.includes(section)
        ? section
        : null
      : tabs[0];
  if (!tab) return <p>دسترسی به خدمات فعال نیست.</p>;
  const offers = (d.offers ?? []).filter(
      (o) => o.active !== false && Date.parse(o.expires) > Date.now(),
    ),
    clubs = d.clubs ?? [];
  return (
    <ServiceState.Provider
      value={{ failed: submit.isError, success: submit.isSuccess }}
    >
      <main className="community-panel space-y-5 min-w-0" dir="rtl">
        <header className="flex flex-wrap justify-between gap-4">
          <div>
            <small>{admin ? "مدیریت خدمات" : "خدمات باشگاه"}</small>
            <h3>{labels[tab]}</h3>
          </div>
          {!reviewClub && (!admin || tab === "terms") && clubs.length > 0 && (
            <KitSelect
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
            </KitSelect>
          )}
        </header>
        {!admin && metric && (
          <Metrics
            items={[
              ["مشتری", metric.customers],
              ["رزرو", metric.total],
              ["پذیرش", metric.visits],
              ["لغو", metric.cancelled],
            ]}
          />
        )}
        {submit.isError && (
          <p role="alert" className="text-error">
            عملیات انجام نشد. اطلاعات، دسترسی یا موارد تکراری را بررسی کنید.
          </p>
        )}
        {submit.isSuccess && (
          <p role="status" className="text-success">
            ثبت شد • {n(submit.data.affected)} مورد
          </p>
        )}
        <Card
          key={
            club +
            ":" +
            tab +
            ":" +
            (admin && ["reviews", "discount"].includes(tab)
              ? "manage"
              : submit.data?.affected)
          }
        >
          {admin &&
            ["tickets", "content", "access", "credit", "terms"].includes(
              tab,
            ) && (
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 mb-4">
                <div className="grow">
                  <Input
                    placeholder="جست‌وجو در فهرست"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </div>
                {tab === "tickets" && casesList.controls}
                {tab === "tickets" && (
                  <KitSelect
                    aria-label="وضعیت درخواست"
                    value={ticketStatus}
                    onChange={(e) => setTicketStatus(e.target.value)}
                  >
                    <option value="">همه درخواست‌ها</option>
                    <option value="open">منتظر پاسخ</option>
                    <option value="closed">بسته شده</option>
                  </KitSelect>
                )}
              </div>
            )}
          {!club && (!admin || tab === "terms") && tab !== "tickets" ? (
            <p>
              ابتدا یک باشگاه ثبت کنید. مدیریت خدمات به مالک باشگاه اختصاص دارد.
            </p>
          ) : (
            <>
              {tab === "access" && (
                <>
                  {staffList.controls}
                  <Records
                    rows={staffList.data}
                    fields={[
                      ["کارمند", (s) => s.name],
                      ["نقش", (s) => s.profile],
                      [
                        "دسترسی‌ها",
                        (s) => (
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
                        ),
                      ],
                    ]}
                  />
                </>
              )}
              {tab === "members" && (
                <>
                  <p>
                    پس از دریافت وجه حضوری برای عضو ثبت‌نام‌شده بسته صادر کنید.
                    برای اشتراک ۳۰ روزه با جلسات نامحدود، تعداد را صفر وارد
                    کنید.
                  </p>
                  <PassForm {...props} />
                  <h6>مشتریان به ترتیب مراجعه</h6>
                  {membersList.controls}
                  <Records
                    rows={membersList.data}
                    fields={[
                      ["عضو", (m) => m.name],
                      ["مراجعه", (m) => n(m.visits)],
                      [
                        "آخرین مراجعه",
                        (m) => (m.last ? date(m.last) : "بدون پذیرش"),
                      ],
                    ]}
                  />
                  <h6 className="mt-5">بسته‌های صادرشده</h6>
                  {passesList.controls}
                  <Records
                    rows={passesList.data}
                    fields={[
                      ["عضو", (p) => p.name],
                      ["بسته", (p) => p.label],
                      [
                        "باقی‌مانده",
                        (p) =>
                          p.remaining == null ? "نامحدود" : n(p.remaining),
                      ],
                      ["انقضا", (p) => date(p.expires)],
                    ]}
                  />
                </>
              )}
              {tab === "team" && (
                <>
                  <p>شماره حسابی را وارد کنید که نقش مربی دارد.</p>
                  <CoachForm {...props} />
                  {coachesList.controls}
                  <Records
                    rows={coachesList.data}
                    fields={[
                      ["مربی", (c) => c.name],
                      [
                        "",
                        (c) => (
                          <Button
                            size="sm"
                            onClick={() =>
                              save({ action: "remove", club: club!, id: c.id })
                            }
                          >
                            قطع همکاری
                          </Button>
                        ),
                      ],
                    ]}
                  />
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
                  {closuresList.controls}
                  <Records
                    rows={closuresList.data}
                    fields={[
                      ["تاریخ", (c) => c.day],
                      [
                        "",
                        (c) => (
                          <Button
                            key={c.day}
                            onClick={() =>
                              save({ action: "open", club: club!, day: c.day })
                            }
                          >
                            بازگشایی
                          </Button>
                        ),
                      ],
                    ]}
                  />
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
                  {caseId && (
                    <Button size="sm" onClick={() => focusCase("")}>
                      همه درخواست‌ها
                    </Button>
                  )}{" "}
                  {!!casesList.data.length && (
                    <Records
                      rows={casesList.data}
                      fields={[
                        [
                          "درخواست",
                          (c) => (
                            <div className="min-w-52 space-y-3">
                              <button
                                className="text-xs rounded-lg bg-gray-400/10 p-2"
                                onClick={() => focusCase(c.id)}
                              >
                                #{c.id.slice(0, 8)}
                              </button>
                              <h5>
                                {c.name} •{" "}
                                {topics[c.kind as keyof typeof topics] ||
                                  c.kind}
                              </h5>
                            </div>
                          ),
                        ],
                        [
                          "شرح و پاسخ",
                          (c) => (
                            <div className="min-w-60 space-y-3">
                              <p>{c.body}</p>
                              {c.closed ? (
                                <p className="rounded-xl p-4 bg-gray-400/10">
                                  پاسخ • {c.reply}
                                </p>
                              ) : admin ? (
                                <AnswerForm {...props} target={c.id} />
                              ) : (
                                <small>منتظر پاسخ</small>
                              )}
                            </div>
                          ),
                        ],
                        [
                          "روند رسیدگی",
                          (c) => (
                            <aside className="border-s ps-5 space-y-4">
                              <span
                                className={
                                  "inline-block px-3 py-1 rounded-lg " +
                                  (c.closed
                                    ? "bg-success-subtle text-success"
                                    : "bg-primary-subtle text-primary")
                                }
                              >
                                {c.closed ? "بسته شده" : "منتظر پاسخ"}
                              </span>
                              <p>
                                ● ثبت درخواست · {c.name}
                                <br />
                                {c.created_at &&
                                  new Date(c.created_at).toLocaleString(
                                    "fa-IR",
                                  )}
                              </p>
                              {c.closed && (
                                <p>
                                  ● پاسخ پشتیبانی · {c.responder}
                                  <br />
                                  {c.answered &&
                                    new Date(c.answered).toLocaleString(
                                      "fa-IR",
                                    )}
                                </p>
                              )}
                            </aside>
                          ),
                        ],
                      ]}
                    />
                  )}
                  {!casesList.data.length && (
                    <div className="grid justify-items-center gap-3 py-12 text-center">
                      <Icon name="ticket" size={42} />
                      <b>درخواستی پیدا نشد</b>
                    </div>
                  )}
                </>
              )}
              {admin && tab === "reviews" && (
                <Reviews
                  data={d}
                  save={save}
                  busy={submit.isPending}
                  failed={submit.isError}
                />
              )}
              {!admin && tab === "reviews" && (
                <>
                  {reviewsList.controls}
                  <Records
                    rows={reviewsList.data}
                    fields={[
                      ["نام", (r) => r.name],
                      ["امتیاز", (r) => n(r.stars)],
                      ["نظر", (r) => r.body],
                      [
                        "پاسخ",
                        (r) => (
                          <div className="min-w-48">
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
                          </div>
                        ),
                      ],
                    ]}
                  />
                </>
              )}
              {admin && tab === "discount" && (
                <Offers
                  data={d}
                  save={save}
                  busy={submit.isPending}
                  failed={submit.isError}
                  success={submit.isSuccess}
                />
              )}
              {!admin && tab === "discount" && (
                <>
                  <OfferForm {...props} />
                  {offersList.controls}
                  <Records
                    rows={offersList.data}
                    fields={[
                      ["کد", (o) => o.code],
                      ["درصد", (o) => n(o.percent)],
                      ["انقضا", (o) => date(o.expires)],
                      [
                        "باشگاه",
                        (o) =>
                          clubs.find((c) => c.id === o.club)?.name ?? "سراسری",
                      ],
                      [
                        "",
                        (o) => (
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
                        ),
                      ],
                    ]}
                  />
                </>
              )}
              {tab === "terms" && (
                <>
                  {admin && (
                    <>
                      <h5>وضعیت قرارداد باشگاه‌ها</h5>
                      {contracts.controls}
                      <div className="overflow-auto max-h-80 mb-5">
                        <DataTable<(typeof contracts.data)[number]>
                          data={contracts.data}
                          hidePagination
                          selectable
                          className="w-full whitespace-nowrap"
                          emptyMessage="باشگاهی پیدا نشد."
                          rowClassName={(r) =>
                            r.id === club ? "bg-primary-subtle" : ""
                          }
                          columns={[
                            {
                              id: "club",
                              header: "باشگاه",
                              accessorKey: "name",
                            },
                            {
                              id: "commission",
                              header: "کمیسیون",
                              cell: ({ row }) => {
                                const t = d.terms?.find(
                                  (x) => x.club === row.original.id,
                                );
                                return t
                                  ? n(t.commission / 100) + "٪"
                                  : "ثبت نشده";
                              },
                            },
                            {
                              id: "cutoff",
                              header: "مهلت لغو",
                              cell: ({ row }) => {
                                const t = d.terms?.find(
                                  (x) => x.club === row.original.id,
                                );
                                return t ? n(t.cutoff) + " دقیقه" : "—";
                              },
                            },
                            {
                              id: "actions",
                              header: "",
                              cell: ({ row }) => (
                                <Button
                                  size="xs"
                                  onClick={() => choose(row.original.id)}
                                >
                                  {d.terms?.some(
                                    (t) => t.club === row.original.id,
                                  )
                                    ? "مشاهده و ویرایش"
                                    : "تنظیم قرارداد"}
                                </Button>
                              ),
                            },
                          ]}
                        />
                      </div>
                      <h5>{clubs.find((r) => r.id === club)?.name}</h5>
                    </>
                  )}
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
                  {admin && (
                    <TermsForm
                      key={club}
                      {...props}
                      initial={
                        currentTerm
                          ? {
                              commission: currentTerm.commission,
                              cutoff: currentTerm.cutoff,
                              body: currentTerm.contract,
                            }
                          : undefined
                      }
                    />
                  )}
                </>
              )}
            </>
          )}
        </Card>
        {tab === "discount" && offers.length > 0 && (
          <Insights
            future
            title="زمان پایان تخفیف‌های فعال"
            series={["انقضا"]}
            points={offers.map((o) => ({ day: localDay(o.expires), a: 1 }))}
            groupTitle="درصد تخفیف فعال"
            groups={[
              ["تا ۱۰٪", offers.filter((o) => o.percent <= 10).length],
              [
                "۱۱ تا ۲۵٪",
                offers.filter((o) => o.percent > 10 && o.percent <= 25).length,
              ],
              ["بیش از ۲۵٪", offers.filter((o) => o.percent > 25).length],
            ]}
          />
        )}
        {tab === "tickets" && !!d.cases?.length && (
          <Insights
            title="درخواست‌های ورودی"
            series={["ثبت درخواست"]}
            points={d.cases.flatMap((t) =>
              t.created_at ? [{ day: localDay(t.created_at), a: 1 }] : [],
            )}
            groupTitle="وضعیت درخواست‌ها"
            groups={[
              ["باز", d.cases.filter((t) => !t.closed).length],
              ["بسته", d.cases.filter((t) => t.closed).length],
            ]}
          />
        )}
        {tab === "reviews" && !!d.reviews?.length && (
          <Insights
            title="نظرات ثبت‌شده"
            series={["نظر", "دارای پاسخ"]}
            points={d.reviews.flatMap((t) =>
              t.created_at
                ? [{ day: localDay(t.created_at), a: 1, b: t.reply ? 1 : 0 }]
                : [],
            )}
            groupTitle="توزیع امتیازها"
            groups={[5, 4, 3, 2, 1].map((star) => [
              n(star) + " ستاره",
              d.reviews!.filter((r) => r.stars === star).length,
            ])}
          />
        )}
      </main>
    </ServiceState.Provider>
  );
}
