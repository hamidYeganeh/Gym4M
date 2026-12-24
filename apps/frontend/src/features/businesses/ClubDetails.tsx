"use client";
import Records from "@/components/shared/Records";
import Services from "../community/Services";
import { useRouter } from "next/navigation";
import ReceptionPanel from "./ReceptionPanel";
import Link from "next/link";
import { TbChevronLeft, TbChevronRight } from "@repo/icons";
import { useState, useRef, useEffect, type ReactNode } from "react";
import Avatar from "@repo/ui/kit/Avatar";
import Card from "@repo/ui/kit/Card";
import Button from "@repo/ui/kit/Button";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import type { Portal, Status } from "@repo/api/businesses/businesses.dto";
import {
  clubImage,
  documentUrl,
} from "@repo/api/businesses/businesses.endpoints";
import { actions, base, days, date, button, groups } from "./labels";
import { StatusBadge } from "./ClubList";
import ClubMap from "./ClubMap";
import Calendar from "./Calendar";
const transitions: Record<Status, string[]> = {
  draft: ["submit"],
  revision: ["submit"],
  rejected: ["submit"],
  active: ["suspend"],
  pending: ["approve", "revise", "reject"],
  suspended: ["activate"],
  trash: ["restore"],
};
function ClubTabs({
  children,
  active,
}: {
  children: ReactNode;
  active: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, change] = useState({ start: false, end: false });
  function sync() {
    const el = ref.current;
    if (el)
      change({
        start: Math.abs(el.scrollLeft) > 1,
        end: Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 1,
      });
  }
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.children[active]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
    sync();
    return () => ro.disconnect();
  }, [active]);
  return (
    <div className="flex items-center gap-1 border-b mb-6 min-w-0">
      <button
        type="button"
        className="p-1 disabled:opacity-20"
        aria-label="تب‌های قبلی"
        disabled={!edges.start}
        onClick={() => ref.current?.scrollBy({ left: 210, behavior: "smooth" })}
      >
        <TbChevronRight size={20} />
      </button>
      <div
        role="tablist"
        aria-label="بخش‌های باشگاه"
        ref={ref}
        dir="rtl"
        className="min-w-0 flex grow overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&>button]:shrink-0"
        style={{
          maskImage:
            "linear-gradient(to right," +
            (edges.end ? "transparent" : "black") +
            ",black 24px,black calc(100% - 24px)," +
            (edges.start ? "transparent" : "black") +
            ")",
        }}
        onScroll={sync}
        onKeyDown={(e) => {
          const el = ref.current!;
          const i = Array.from(el.children).indexOf(e.target as Element);
          const next =
            e.key === "ArrowLeft"
              ? i + 1
              : e.key === "ArrowRight"
                ? i - 1
                : e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? el.children.length - 1
                    : null;
          if (next !== null) {
            e.preventDefault();
            (
              el.children[
                (next + el.children.length) % el.children.length
              ] as HTMLElement
            ).focus();
          }
        }}
      >
        {children}
      </div>
      <button
        type="button"
        className="p-1 disabled:opacity-20"
        aria-label="تب‌های بعدی"
        disabled={!edges.end}
        onClick={() =>
          ref.current?.scrollBy({ left: -210, behavior: "smooth" })
        }
      >
        <TbChevronLeft size={20} />
      </button>
    </div>
  );
}
export default function ClubDetails({
  portal,
  id,
  owner,
  initial = 0,
}: {
  portal: Portal;
  id: string;
  owner?: string;
  initial?: number;
}) {
  const router = useRouter();
  const [tab, set] = useState(initial);
  const { detail, change, resources, writable } = useClubs(portal, id, true);
  const { list } = useClubs(portal);
  const club = detail.data;
  if (owner && club && owner !== club.owner)
    return <p>باشگاه متعلق به این کسب‌وکار نیست.</p>;
  if (!club)
    return (
      <p>{detail.isError ? "باشگاه پیدا نشد." : "در حال دریافت اطلاعات…"}</p>
    );
  const { profile: p, status } = club;
  const admin = portal === "admin";
  const buttons = admin
    ? [...transitions[status], ...(status === "trash" ? [] : ["delete"])]
    : transitions[status].filter((a) => a === "submit");
  const img = (image: string) => clubImage(portal, id, image);
  const items = [p.logo, p.cover, ...p.gallery].filter((v): v is string => !!v);
  function decide(action: string) {
    const required = ["suspend", "revise", "reject"].includes(action);
    const reason = required
      ? prompt("دلیل تصمیم را وارد کنید")
      : confirm(actions[action] + "؟")
        ? ""
        : null;
    if (reason === null || (required && !reason.trim())) return;
    change.mutate({
      kind: "status",
      id,
      body: { action, reason, version: club!.version },
    });
  }
  return (
    <main className="space-y-5">
      <Link href={base(portal)}>بازگشت به باشگاه‌ها</Link>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,1fr)_minmax(0,2fr)] items-start gap-5">
        <Card>
          <div className="space-y-5 text-center">
            {p.cover && (
              <div
                className="h-32 bg-cover bg-center rounded-xl"
                style={{ backgroundImage: "url(" + img(p.cover) + ")" }}
              />
            )}
            <Avatar
              size={88}
              className="bg-sky-100 text-sky-900"
              shape="circle"
              src={p.logo ? img(p.logo) : undefined}
            >
              {p.name[0]}
            </Avatar>
            <h4>{p.name}</h4>
            <StatusBadge status={status} />
            <dl className="space-y-5 text-start">
              {[
                ["نوع مجموعه", p.type],
                ["مالک", club.members.find((m) => m.id === club.owner)?.name],
                ["تلفن", p.phones?.join("، ") || p.phone],
                [
                  "نشانی",
                  [p.province, p.city, p.district, p.neighborhood, p.address]
                    .filter(Boolean)
                    .join("، "),
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd className="font-bold heading-text">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            {writable && !["suspended", "trash"].includes(status) && (
              <Link
                className={button + " w-full"}
                href={base(portal) + "/" + id + "/edit"}
              >
                ویرایش باشگاه
              </Link>
            )}
            {writable &&
              buttons.map((a) => (
                <Button
                  key={a}
                  block
                  disabled={change.isPending}
                  onClick={() => decide(a)}
                >
                  {actions[a]}
                </Button>
              ))}
            {change.isError && (
              <p role="alert">
                عملیات انجام نشد. برای ارسال، تلفن، استان، شهر، نشانی، موقعیت و
                رشته ورزشی الزامی است.
              </p>
            )}
          </div>
        </Card>
        <Card className="min-w-0 overflow-hidden">
          <ClubTabs active={tab}>
            {[
              "نمای کلی",
              "شعب",
              "مدیران",
              "رشته‌ها و خدمات",
              "امکانات و تجهیزات",
              "ساعات کاری",
              "گالری",
              "مدارک",
              "فعالیت‌ها",
              "سانس‌ها",
              "رزروها",
              "نظرات",
            ].map((s, i) => (
              <button
                key={s}
                className="px-3 py-3 font-bold cursor-pointer border-b-2 border-transparent aria-pressed:border-primary aria-pressed:text-emerald-700 dark:aria-pressed:text-primary"
                role="tab"
                id={"club-tab-" + i}
                aria-selected={tab === i}
                aria-controls="club-section"
                aria-pressed={tab === i}
                onClick={() =>
                  admin && i >= 9
                    ? router.push(
                        base(portal) +
                          "/" +
                          club.owner +
                          "/clubs/" +
                          id +
                          "/" +
                          ["slots", "bookings", "reviews"][i - 9],
                      )
                    : set(i)
                }
              >
                {s}
              </button>
            ))}
          </ClubTabs>
          <div
            role="tabpanel"
            id="club-section"
            aria-labelledby={"club-tab-" + tab}
            className="space-y-4"
          >
            {tab === 0 && (
              <>
                <h5>معرفی مجموعه</h5>
                <p>{p.description || "توضیحاتی ثبت نشده است."}</p>
                {club.events[0]?.reason && (
                  <div className="border p-4 rounded-xl">
                    {club.events[0].reason}
                  </div>
                )}
                {p.lat !== null && p.lng !== null && (
                  <ClubMap
                    point={[p.lng, p.lat]}
                    pick={undefined}
                    clubs={[{ ...club, ownerName: "", slots: 0, bookings: 0 }]}
                    base={base(portal)}
                  />
                )}
              </>
            )}
            {tab === 1 && !!p.branchIds?.length && (
              <Records
                rows={p.branchIds}
                fields={[
                  [
                    "شعبه",
                    (id) =>
                      list.data?.find((x) => x.id === id)?.profile.name ?? id,
                  ],
                ]}
              />
            )}
            {tab === 1 &&
              !p.branchIds?.length &&
              (p.branches.length ? (
                <Records
                  rows={p.branches}
                  fields={[
                    ["شعبه", (b) => b.name],
                    ["نشانی", (b) => b.address],
                  ]}
                />
              ) : (
                "شعبه‌ای ثبت نشده است."
              ))}
            {tab === 2 && (
              <Records
                rows={club.members}
                fields={[
                  ["نام", (m) => m.name],
                  [
                    "نقش",
                    (m) =>
                      m.id === club.owner
                        ? "مالک"
                        : m.reception
                          ? "پذیرش"
                          : "مدیر",
                  ],
                ]}
              />
            )}
            {(tab === 3 || tab === 4) &&
              (["sports", "services", "facilities", "equipment"] as const)
                .slice(tab === 3 ? 0 : 2, tab === 3 ? 2 : 4)
                .map((k) => (
                  <Card key={k}>
                    <h6>{groups[k][0]}</h6>
                    {p[k]
                      .map(
                        (id) =>
                          resources.data?.find((o) => o.id === id)?.name ??
                          "غیرفعال",
                      )
                      .join("، ") || "—"}
                  </Card>
                ))}
            {tab === 5 && (
              <>
                {p.hours.map((h, i) => (
                  <div key={i} className="flex justify-between border-b pb-3">
                    <strong>{days[i]}</strong>
                    {h.closed ? "تعطیل" : h.open + " تا " + h.close}
                  </div>
                ))}
                <p>{p.holidays}</p>
              </>
            )}
            {(tab === 6 || tab === 7) && (
              <div className="flex flex-wrap gap-3">
                {(tab === 6 ? items : p.documents).map((image) => (
                  <a
                    href={tab === 7 ? documentUrl(portal, image) : img(image)}
                    key={image}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Avatar
                      shape="round"
                      size={128}
                      src={tab === 7 ? documentUrl(portal, image) : img(image)}
                    />
                  </a>
                ))}
                {!(tab === 6 ? items : p.documents).length &&
                  "تصویری ثبت نشده است."}
              </div>
            )}
            {tab === 8 && (
              <Records
                rows={club.events}
                fields={[
                  ["رویداد", (e) => actions[e.action]],
                  ["کاربر", (e) => e.actor],
                  ["زمان", (e) => date(e.date)],
                  ["دلیل", (e) => e.reason],
                ]}
              />
            )}
            {tab === 11 && <Services portal={portal} reviewClub={id} />}
            {tab === 9 && <Calendar id={id} portal={portal} />}
            {tab === 10 && (
              <ReceptionPanel portal={portal} club={club} writable={writable} />
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
