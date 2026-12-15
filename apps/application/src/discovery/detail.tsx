"use client";
import { Reviews } from "./membership";
import { Press } from "@/components/press";
import { useCommunity } from "@repo/api/community/community.hooks";
import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  FiArrowRight,
  FiArrowLeft,
  FiShare2,
  FiMapPin,
  FiActivity,
  FiClock,
  FiLayers,
  FiPhone,
  FiCalendar,
} from "react-icons/fi";
import {
  useClub,
  useSlots,
  useReservations,
} from "@repo/api/discovery/discovery.hooks";
import { useSession } from "@repo/api/auth/auth.hooks";
import type {
  PublicClub,
  AvailableSlot,
} from "@repo/api/discovery/discovery.dto";
import { Heart, Failure, useShell } from "./shared";
import { list, image, locationText, price, time, day, number } from "./utils";
const tabs = ["معرفی", "سانس‌ها", "امکانات", "نشانی"];
const days = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
];
function Info({ club, tab }: { club: PublicClub; tab: number }) {
  const p = club.profile,
    [expanded, toggle] = useState(false);
  if (tab === 3)
    return (
      <>
        <h2>نشانی باشگاه</h2>
        <p>{p.address}</p>
        {p.lat != null && p.lng != null && (
          <a
            target="_blank"
            rel="noreferrer"
            href={"https://maps.google.com/?q=" + p.lat + "," + p.lng}
          >
            نمایش روی نقشه
          </a>
        )}
        <p>
          <a href={"tel:" + p.phone}>{p.phone}</a>
        </p>
        {p.branches.map((b, i) => (
          <p key={i}>
            {b.name} · {b.address}
          </p>
        ))}
      </>
    );
  if (tab === 2)
    return (
      <>
        {(["sports", "services", "facilities", "equipment"] as const).map(
          (field, i) => (
            <section key={field}>
              <b>{["رشته‌ها", "خدمات", "امکانات", "تجهیزات"][i]}</b>
              <p>
                {p[field]
                  .map((id) => club.labels?.[id])
                  .filter(Boolean)
                  .join("، ") || "اطلاعات ثبت نشده"}
              </p>
            </section>
          ),
        )}
      </>
    );
  return (
    <>
      <div className="stats">
        <span>
          <FiActivity />
          رشته‌ها<b>{number(p.sports.length)}</b>
        </span>
        <span>
          <FiCalendar />
          روز کاری<b>{number(p.hours.filter((h) => !h.closed).length)} روز</b>
        </span>
        <span>
          <FiLayers />
          تجهیزات<b>{number(p.equipment.length)}</b>
        </span>
        <a href={"tel:" + p.phone}>
          <FiPhone />
          تماس<b>باشگاه</b>
        </a>
      </div>
      <h2>درباره باشگاه</h2>
      <p>{p.description || p.type}</p>
      <button onClick={() => toggle(!expanded)}>
        {expanded ? "بستن" : "ساعات فعالیت"} <FiClock />
      </button>
      {expanded && (
        <>
          {p.hours.map((h, i) => (
            <header key={i}>
              {days[i]}
              <b dir="ltr">{h.closed ? "تعطیل" : h.open + " – " + h.close}</b>
            </header>
          ))}
          {p.holidays}
        </>
      )}
    </>
  );
}
function Reserve({
  id,
  slot,
  code,
  membership,
}: {
  id: string;
  slot?: AvailableSlot;
  code: string;
  membership: string;
}) {
  const session = useSession("account"),
    { reserve } = useReservations(session.data?.user.id || ""),
    { open } = useShell();
  return (
    <div>
      {reserve.isError && (
        <small role="alert">
          رزرو انجام نشد. ظرفیت، کد تخفیف و اعتبار اشتراک را بررسی کنید.
        </small>
      )}
      <Press
        className="green"
        disabled={!slot || session.isPending || reserve.isPending}
        onClick={() => {
          if (!session.data) return open("حساب من");
          if (slot)
            reserve.mutate(
              {
                clubId: id,
                slotId: slot.id,
                code: code || undefined,
                membership: membership || undefined,
              },
              { onSuccess: () => open("رزروهای من") },
            );
        }}
      >
        {!slot ? "انتخاب سانس" : session.data ? "تأیید رزرو" : "ورود و رزرو"}{" "}
        <FiArrowLeft />
      </Press>
    </div>
  );
}
export function Detail() {
  const { clubId: id } = useParams<{ clubId: string }>(),
    params = useSearchParams();
  const session = useSession("account");
  const account = useCommunity("account", session.data?.user.id ?? "");
  const feed = useCommunity("discovery", "", id);
  const [code, setCode] = useState(""),
    [membership, setMembership] = useState("");
  const club = useClub(id),
    slots = useSlots(id),
    [selected, select] = useState(params.get("slot")),
    [tab, set] = useState(params.has("slots") || selected ? 1 : 0),
    [message, show] = useState("");
  const c = club.data,
    available = slots.data?.filter((s) => s.available > 0),
    slot = available?.find((s) => s.id === selected);
  if (!c)
    return (
      <section className="panel">
        <Link href={list}>بازگشت به باشگاه‌ها</Link>
        {club.isError ? <Failure retry={club.refetch} /> : "در حال دریافت…"}
      </section>
    );
  async function share() {
    try {
      if (navigator.share) await navigator.share({ url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        show("لینک کپی شد");
      }
    } catch {
      show("اشتراک‌گذاری انجام نشد");
    }
  }
  return (
    <>
      <section
        className="photo cover"
        style={{ backgroundImage: "url(" + image(c, 2) + ")" }}
      >
        <header>
          <Link
            className="bubble"
            aria-label="باشگاه‌ها"

            href={list}
          >
            <FiArrowRight />
          </Link>
          <span>
            {message}
            <Heart id={id} />
            <button
              className="bubble"
              aria-label="اشتراک‌گذاری"
              onClick={share}
            >
              <FiShare2 />
            </button>
          </span>
        </header>
        <div>
          <h1>{c.profile.name}</h1>
          <p>
            <FiMapPin />
            {locationText(c)} · {c.profile.type}
          </p>
          <span>
            {c.profile.sports
              .map((k) => c.labels?.[k])
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>
      </section>
      <section className="panel overlap">
        <div className="tabs">
          {tabs.map((t, i) => (
            <Press key={t} aria-pressed={tab === i} onClick={() => set(i)}>
              {t}
            </Press>
          ))}
        </div>
        {tab !== 1 ? (
          <>
            <Info tab={tab} club={c} />
            {tab === 0 && <Reviews club={id} />}
          </>
        ) : slots.isError ? (
          <Failure retry={slots.refetch} />
        ) : slots.isPending ? (
          "در حال دریافت…"
        ) : available?.length ? (
          <>
            <h2>انتخاب سانس</h2>
            {feed.view.data && (
              <p>
                لغو تا{" "}
                {feed.view.data.cutoff
                  ? number(feed.view.data.cutoff) + " دقیقه پیش از شروع"
                  : "شروع سانس"}
              </p>
            )}
            <div className="surface">
              {session.data && (
                <select
                  aria-label="روش رزرو"
                  value={membership}
                  onChange={(e) => {
                    setMembership(e.target.value);
                    setCode("");
                  }}
                >
                  <option value="">رزرو عادی</option>
                  {account.view.data?.passes
                    ?.filter(
                      (p) =>
                        p.club === id &&
                        (!slot ||
                          (slot.price > 0 &&
                            Date.parse(p.expires) > Date.parse(slot.starts))),
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} • {p.remaining ?? "نامحدود"}
                      </option>
                    ))}
                </select>
              )}
              {!membership && (
                <input
                  maxLength={24}
                  aria-label="کد تخفیف"
                  placeholder="کد تخفیف (اختیاری)"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              )}
            </div>
            {available.map((s) => (
              <Press
                tile
                key={s.id}
                className="slot"
                aria-pressed={s.id === selected}
                onClick={() => {
                  select(s.id);
                  setMembership("");
                  if (!s.price) setCode("");
                }}
              >
                <span>
                  {day(s.starts)}
                  <br />
                  <b dir="ltr">
                    {time(s.starts)} – {time(s.ends)}
                  </b>
                </span>
                <span>
                  {price(s.price)}
                  <br />
                  {number(s.available)} جای خالی
                </span>
              </Press>
            ))}
          </>
        ) : (
          "سانس آزادی وجود ندارد."
        )}
      </section>
      <footer>
        <b>
          {tab === 1 && slot ? (
            membership ? (
              "از اشتراک"
            ) : (
              price(slot.price)
            )
          ) : (
            <>
              {c.fromPrice ? "از " : ""}
              {price(c.fromPrice)}
            </>
          )}
        </b>
        {tab === 1 ? (
          <Reserve id={id} slot={slot} code={code} membership={membership} />
        ) : (
          <Press className="green" onClick={() => set(1)}>
            رزرو سانس <FiArrowLeft />
          </Press>
        )}
      </footer>
    </>
  );
}
