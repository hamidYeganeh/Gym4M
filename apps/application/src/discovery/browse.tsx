"use client";
import { NextSession } from "./next-session";
import { AnimatePresence } from "motion/react";
import { Featured } from "./featured";
import { Banners } from "./membership";
import { ExploreMap } from "./explore-map";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FiActivity,
  FiMapPin,
  FiUser,
  FiAward,
  FiClock,
  FiChevronLeft,
} from "react-icons/fi";
import {
  useDiscovery,
  useClub,
  useSlots,
} from "@repo/api/discovery/discovery.hooks";
import type { PublicClub } from "@repo/api/discovery/discovery.dto";
import {
  locationText,
  href,
  image,
  price,
  list,
  day,
  time,
  number,
} from "./utils";
import { Failure, Heart, Search, Sheet, useShell } from "./shared";
function Card({
  club: c,
  index,
  featured = false,
}: {
  club: PublicClub;
  index: number;
  featured?: boolean;
}) {
  return (
    <article
      className={"photo " + (featured ? "feature" : "portrait")}
      style={{ backgroundImage: "url(" + image(c, index) + ")" }}
    >
      <Link href={href(c)}>
        {featured && (
          <small>
            <FiAward />
            پیشنهاد جیم‌فورمی
          </small>
        )}
        <h2>{c.profile.name}</h2>
        <span>
          <FiMapPin />
          {locationText(c)}
        </span>
        <b>
          {c.fromPrice ? "از " : ""}
          {price(c.fromPrice)}
        </b>
      </Link>
      {featured && <Heart id={c.id} />}
    </article>
  );
}
export function Home() {
  const clubs = useDiscovery({ pageSize: 8 }),
    { open, saved } = useShell();
  return (
    <>
      <section className="photo hero">
        <header>
          <strong dir="ltr">
            <FiActivity /> Gym4Me
          </strong>
          <Link className="coach-link" href="/discovery/coach/today">
            فضای مربی
          </Link>
          <button aria-label="حساب من" onClick={() => open("حساب من")}>
            <FiUser />
          </button>
        </header>
        <div>
          <h1>
            امروز کجا
            <br />
            تمرین می‌کنی؟
          </h1>
          <p>باشگاه نزدیکت را پیدا کن و سانس بگیر.</p>
          <Search />
        </div>
      </section>
      <section className="panel overlap">
        <NextSession />
        <Banners />
        <Featured />
        <div className="shortcuts">
          <Link href={list}>
            <FiActivity />
            <b>{clubs.data ? number(clubs.data.total) : "…"}</b>باشگاه فعال
          </Link>
          <Link href={list + "?saved=1"}>
            <FiAward />
            <b>{number(saved.length)}</b>ذخیره‌های من
          </Link>
        </div>
        <header>
          <h2>باشگاه‌های منتخب</h2>
          <Link href={list}>مشاهده همه</Link>
        </header>
        {clubs.isError ? (
          <Failure retry={clubs.refetch} />
        ) : clubs.isPending ? (
          "در حال دریافت…"
        ) : clubs.data.total ? (
          <div className="rail">
            {clubs.data.items.map((c, i) => (
              <Card key={c.id} club={c} index={i} />
            ))}
          </div>
        ) : (
          "هنوز باشگاهی ثبت نشده است."
        )}
      </section>
    </>
  );
}
function Row({ c, i }: { c: PublicClub; i: number }) {
  return (
    <div className="row">
      <Link href={href(c)}>
        <i style={{ backgroundImage: "url(" + image(c, i) + ")" }} />
        <div>
          <b>{c.profile.name}</b>
          <p>{locationText(c)}</p>
          {price(c.fromPrice)}
        </div>
      </Link>
      <Heart id={c.id} />
    </div>
  );
}
function Saved({ id }: { id: string }) {
  const club = useClub(id);
  return club.data ? (
    <Row c={club.data} i={0} />
  ) : club.isError ? (
    <header>
      باشگاه در دسترس نیست
      <Heart id={id} />
    </header>
  ) : (
    "در حال دریافت…"
  );
}
function Upcoming({ club }: { club: PublicClub }) {
  const slots = useSlots(club.id);
  return (
    <>
      <header>
        <h2>نزدیک‌ترین سانس‌ها</h2>
        <Link href={href(club) + "?slots=1"}>مشاهده همه</Link>
      </header>
      {slots.isError ? (
        <Failure retry={slots.refetch} />
      ) : (
        slots.data
          ?.filter((s) => s.available > 0)
          .slice(0, 4)
          .map((s, i) => (
            <Link
              className="row"
              key={s.id}
              href={href(club) + "?slot=" + s.id}
            >
              <i
                style={{ backgroundImage: "url(" + image(club, i + 1) + ")" }}
              />
              <div>
                <b>
                  <FiClock />
                  {day(s.starts)} · {time(s.starts)}
                </b>
                <p>{number(s.available)} جای خالی</p>
                {price(s.price)}
              </div>
              <FiChevronLeft />
            </Link>
          ))
      )}
      {slots.data &&
        !slots.data.some((s) => s.available > 0) &&
        "سانس آزادی وجود ندارد."}
    </>
  );
}
export function List() {
  const params = useSearchParams(),
    { saved } = useShell();
  return params.has("saved") ? (
    <section className="panel">
      <header>
        <h2>باشگاه‌های ذخیره‌شده</h2>
        <Link href={list}>کاوش</Link>
      </header>
      {saved.length
        ? saved.map((id) => <Saved id={id} key={id} />)
        : "با لمس قلب، باشگاه را اینجا ذخیره کنید."}
    </section>
  ) : (
    <Results key={params.toString()} />
  );
}
function Results() {
  const params = useSearchParams(),
    router = useRouter(),
    [filter, setFilter] = useState(false);
  const search = params.get("search") || "",
    city = params.get("city") || "",
    sport = params.get("sport") || "",
    page = Math.max(1, Number(params.get("page")) || 1);
  const [position, locate] = useState<{
      lat: number;
      lng: number;
      radius: number;
    }>(),
    [locationError, warn] = useState(false);
  const facility = params.get("facility") || "",
    maxPrice = params.get("maxPrice") || "";
  const base = useDiscovery({ pageSize: 20 }),
    query = useDiscovery({
      pageSize: 20,
      ...(position ?? {}),
      ...(facility && { facility }),
      ...(maxPrice && { maxPrice: Number(maxPrice) }),
      ...(search && { search }),
      ...(city && { city }),
      ...(sport && { sport }),
      ...(page > 1 && { page }),
    });
  const sports = new Map<string, string>();
  for (const c of base.data?.items || [])
    for (const id of c.profile.sports)
      if (c.labels?.[id]) sports.set(id, c.labels[id]);
  function url(field: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(field, value);
    else next.delete(field);
    return list + "?" + next;
  }
  const [first, ...rest] = query.data?.items || [];
  return (
    <section className="panel browse">
      <h1>کشف باشگاه‌ها</h1>
      <Search value={search} filter={() => setFilter(true)} />
      <div className="rail chips">
        <Link className={!sport ? "chosen" : ""} href={url("sport", "")}>
          همه
        </Link>
        {Array.from(sports, ([id, name]) => (
          <Link
            key={id}
            className={sport === id ? "chosen" : ""}
            href={url("sport", id)}
          >
            {name}
          </Link>
        ))}
        {city && (
          <Link className="chosen" href={url("city", "")}>
            {city} ×
          </Link>
        )}
        <button onClick={() => setFilter(true)}>
          <FiMapPin />
          فیلترها
        </button>
      </div>
      <AnimatePresence>
        {filter && (
          <Sheet title="جست‌وجوی دقیق" close={() => setFilter(false)}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const next = new URLSearchParams(params);
                next.delete("page");
                for (const name of ["city", "facility", "maxPrice"]) {
                  const v = String(data.get(name)).trim();
                  if (v) next.set(name, v);
                  else next.delete(name);
                }
                router.push(list + "?" + next);
                setFilter(false);
              }}
            >
              <input
                name="city"
                placeholder="نام شهر"
                defaultValue={city}
                maxLength={80}
              />
              <input
                name="facility"
                maxLength={80}
                placeholder="امکانات یا تجهیزات"
                defaultValue={facility}
              />
              <input
                name="maxPrice"
                type="number"
                min={0}
                max={100000000}
                placeholder="سقف قیمت به تومان"
                defaultValue={maxPrice}
              />
              <button className="green">اعمال فیلتر</button>
            </form>
            <Link
              href={list}
              onClick={() => {
                locate(undefined);
                setFilter(false);
              }}
            >
              حذف همه فیلترها
            </Link>
          </Sheet>
        )}
      </AnimatePresence>
      <div className="nearby">
        <button
          onClick={() => {
            if (position) {
              locate(undefined);
              return;
            }
            if (!navigator.geolocation) return warn(true);
            navigator.geolocation.getCurrentPosition(
              (p) => {
                warn(false);
                locate({
                  lat: p.coords.latitude,
                  lng: p.coords.longitude,
                  radius: 5,
                });
              },
              () => warn(true),
              { timeout: 8000 },
            );
          }}
        >
          <FiMapPin />
          {position ? "تا ۵ کیلومتر ×" : "نزدیک من"}
        </button>
        {locationError && <span>موقعیت در دسترس نیست.</span>}
        {query.data && <ExploreMap clubs={query.data.items} />}
      </div>
      {query.isError ? (
        <Failure retry={query.refetch} />
      ) : query.isPending ? (
        "در حال جستجو…"
      ) : !first ? (
        <div className="notice">
          باشگاهی یافت نشد. <Link href={list}>همه باشگاه‌ها</Link>
        </div>
      ) : (
        <>
          <Card club={first} index={1} featured />
          {rest.length ? (
            <>
              <header>
                <h2>باشگاه‌های دیگر</h2>
                <span>{number(query.data.total)} نتیجه</span>
              </header>
              {rest.map((c, i) => (
                <Row key={c.id} c={c} i={i} />
              ))}
            </>
          ) : (
            <Upcoming club={first} />
          )}
          <header>
            {page > 1 && <Link href={url("page", String(page - 1))}>قبلی</Link>}
            {page * 20 < query.data.total && (
              <Link href={url("page", String(page + 1))}>بعدی</Link>
            )}
          </header>
        </>
      )}
    </section>
  );
}
