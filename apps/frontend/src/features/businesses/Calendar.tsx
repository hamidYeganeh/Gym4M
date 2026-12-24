"use client";
import Drawer from "@repo/ui/kit/Drawer";
import KitSelect from "@/components/shared/KitSelect";
import { ListTools, useRouteValue } from "@/features/portal/ListTools";
import { useEffect, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGrid from "@fullcalendar/daygrid";
import timeGrid from "@fullcalendar/timegrid";
import interaction from "@fullcalendar/interaction";
import fa from "@fullcalendar/core/locales/fa";
import type {
  Detail,
  Portal,
  Timing,
} from "@repo/api/businesses/businesses.dto";
import { useClubs } from "@repo/api/businesses/businesses.hooks";
import Button from "@repo/ui/kit/Button";
import Card from "@repo/ui/kit/Card";
import {
  TbChevronLeft,
  TbChevronRight,
  TbPlus,
  TbCalendarRepeat,
} from "@repo/icons";
import { date } from "./labels";
import SlotSummary from "./SlotSummary";
import PlanForm from "./PlanForm/PlanForm";
import SlotForm from "./SlotForm/SlotForm";
const local = (s: string) =>
  new Date(Date.parse(s) + 12600000).toISOString().slice(0, 19);
const monthDay = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  day: "numeric",
  timeZone: "UTC",
});
const ms = 86400000;
function persianMonth(d: Date) {
  const start =
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) -
    (Number(monthDay.format(d)) - 1) * ms;
  let end = start + 29 * ms;
  while (Number(monthDay.format(end)) !== 1 && end < start + 31 * ms) end += ms;
  return { start: new Date(start), end: new Date(end) };
}
const views = {
  persian: {
    type: "dayGrid",
    visibleRange: (date: Date) => {
      const { start, end } = persianMonth(date);
      return {
        start: new Date(+start - ((start.getUTCDay() + 1) % 7) * ms),
        end: new Date(+end + ((6 - end.getUTCDay() + 7) % 7) * ms),
      };
    },
  },
};
const label = (d: Date) =>
  d.toLocaleDateString("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export default function Calendar({
  portal,
  id,
}: {
  portal: Portal;
  id: string;
}) {
  const { detail, writable, change } = useClubs(portal, id);
  const club = detail.data;
  const [day, choose] = useState(() =>
    local(new Date().toISOString()).slice(0, 10),
  );
  const [mode, setMode] = useState("");
  const [preview, previewItems] = useState<Timing[]>([]);
  const [selected, select] = useState("");
  const [message, notify] = useState("");
  const [range, title] = useState("");
  const [period, setPeriod] = useState({ start: 0, end: 0 });
  const [requested, switchView] = useRouteValue<string>("view", "persian");
  const view = ["timeGridDay", "timeGridWeek"].includes(requested)
    ? requested
    : "persian";
  const [scope, setScope] = useRouteValue<string>("availability", "");
  const visible =
    club?.slots.filter(
      (s) =>
        !scope ||
        (scope === "full" ? s.booked >= s.capacity : s.booked < s.capacity),
    ) ?? [];
  const calendar = useRef<FullCalendar>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const api = calendar.current?.getApi();
      if (api && api.view.type !== view) api.changeView(view);
    });
    return () => cancelAnimationFrame(frame);
  }, [view, club?.id]);
  if (!club)
    return (
      <p>{detail.isError ? "تقویم در دسترس نیست." : "در حال دریافت تقویم…"}</p>
    );
  const active = club.status === "active" && writable;
  const slot = club.slots.find((s) => s.id === selected);
  function move(n: number) {
    const api = calendar.current?.getApi();
    if (!api) return;
    if (view === "persian") {
      const range = persianMonth(api.getDate());
      api.gotoDate(n === 1 ? range.end : new Date(+range.start - ms));
    } else if (n === 1) api.next();
    else api.prev();
  }
  function open(v: string) {
    select("");
    notify("");
    previewItems([]);
    setMode(v);
  }
  function event(s: Timing, source?: Detail["slots"][number]) {
    const free = source ? source.capacity - source.booked : s.capacity;
    return {
      id: source?.id ?? "preview",
      title: source
        ? free === 0
          ? "تکمیل"
          : free.toLocaleString("fa-IR") + " جای خالی"
        : "پیش‌نمایش",
      start: local(s.starts),
      end: local(s.ends),
      color: !source
        ? "#fde68a"
        : !free
          ? "#fecaca"
          : source.booked
            ? "#bae6fd"
            : "#a7f3d0",
      textColor: "#132535",
    };
  }
  return (
    <div className="schedule-board space-y-5 min-w-0">
      {active && (
        <div className="flex flex-wrap gap-3">
          <Button
            variant="solid"
            icon={<TbCalendarRepeat />}
            onClick={() => open("plan")}
          >
            ساخت گروهی سانس‌ها
          </Button>
          <Button icon={<TbPlus />} onClick={() => open("one")}>
            سانس تکی
          </Button>
        </div>
      )}
      {!active && (
        <p>
          تقویم فقط قابل مشاهده است. ثبت سانس به باشگاه فعال و دسترسی ویرایش
          نیاز دارد.
        </p>
      )}
      {message && (
        <p role="status" className="p-3 rounded-xl bg-emerald-500/10">
          {message}
        </p>
      )}
      {mode && active && (
        <Drawer
          isOpen
          placement="right"
          width="min(760px,100vw)"
          title={mode === "plan" ? "برنامه سانس‌ها" : "سانس تکی"}
          onClose={() => open("")}
          onRequestClose={() => open("")}
        >
          {mode === "plan" ? (
            <PlanForm
              portal={portal}
              club={club}
              day={day.slice(0, 10)}
              preview={(items) => {
                previewItems(items);
                if (items[0])
                  calendar.current?.getApi().gotoDate(local(items[0].starts));
              }}
              done={(n) => {
                open("");
                notify(n.toLocaleString("fa-IR") + " سانس ثبت شد.");
              }}
            />
          ) : (
            <SlotForm
              key={day}
              portal={portal}
              club={club}
              day={day}
              done={(value) => {
                open("");
                notify("سانس ثبت شد.");
                calendar.current?.getApi().gotoDate(value);
              }}
            />
          )}
        </Drawer>
      )}
      {slot && (
        <Card>
          <div className="flex flex-wrap items-center gap-4">
            <div className="me-auto">
              <h6>
                {date(slot.starts)} تا {date(slot.ends)}
              </h6>
              <p>
                {slot.booked} رزرو از {slot.capacity} •{" "}
                {slot.price.toLocaleString("fa-IR")} تومان
              </p>
            </div>
            {writable && (
              <Button
                loading={change.isPending}
                onClick={() => {
                  if (
                    confirm(
                      "سانس و همه رزروهای آن لغو شوند؟ پرداخت‌های تأییدشده در صف بازپرداخت قرار می‌گیرند.",
                    )
                  )
                    change.mutate(
                      { kind: "cancel", id, slot: slot.id },
                      { onSuccess: () => open("") },
                    );
                }}
              >
                لغو سانس
              </Button>
            )}
            <button onClick={() => select("")}>بستن</button>
          </div>
          {change.isError && <p role="alert">امکان لغو این سانس وجود ندارد.</p>}
        </Card>
      )}
      <div className="flex items-center gap-3 flex-wrap">
        <h5 className="me-auto">{range}</h5>
        <ListTools>
          <KitSelect
            className="rounded-xl bg-gray-100 dark:bg-gray-800"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option value="">تمام سانس‌ها</option>
            <option value="full">تکمیل ظرفیت</option>
            <option value="free">ظرفیت آزاد</option>
          </KitSelect>
          <KitSelect
            value={view}
            className="rounded-xl bg-gray-100 dark:bg-gray-800"
            onChange={(e) => switchView(e.target.value)}
          >
            <option value="persian">ماه شمسی</option>
            <option value="timeGridWeek">هفته</option>
            <option value="timeGridDay">روز</option>
          </KitSelect>
        </ListTools>
        <div className="inline-flex border rounded-xl overflow-hidden">
          {["persian", "timeGridWeek", "timeGridDay"].map((v, i) => (
            <button
              key={v}
              className="cursor-pointer px-5 py-3 aria-pressed:bg-primary aria-pressed:text-gray-950"
              aria-pressed={view === v}
              onClick={() => {
                switchView(v);
              }}
            >
              {["ماه", "هفته", "روز"][i]}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center border rounded-xl">
          <button aria-label="قبلی" className="p-3" onClick={() => move(-1)}>
            <TbChevronRight />
          </button>
          <button
            onClick={() =>
              calendar.current
                ?.getApi()
                .gotoDate(local(new Date().toISOString()))
            }
          >
            امروز
          </button>
          <button aria-label="بعدی" className="p-3" onClick={() => move(1)}>
            <TbChevronLeft />
          </button>
        </div>
      </div>
      <div className="flex gap-2 overflow-auto pb-2">
        {visible
          .filter(
            (s) =>
              !s.cancelled &&
              Date.parse(local(s.starts) + "Z") >= period.start &&
              Date.parse(local(s.starts) + "Z") < period.end,
          )
          .reverse()
          .slice(0, 5)
          .map((s) => (
            <button
              type="button"
              className="shrink-0 rounded-xl border p-3 text-start hover:border-violet-400"
              key={s.id}
              onClick={() => select(s.id)}
            >
              {date(s.starts)}
              <div className="mt-1 text-xs">
                {s.booked.toLocaleString("fa-IR")} از{" "}
                {s.capacity.toLocaleString("fa-IR")} نفر
              </div>
              <div className="mt-2 h-1 rounded-full bg-gray-400/20">
                <div
                  className="h-full rounded-full bg-violet-400"
                  style={{ width: (100 * s.booked) / s.capacity + "%" }}
                />
              </div>
            </button>
          ))}
      </div>
      <SlotSummary
        slots={visible.filter((s) => {
          const t = Date.parse(local(s.starts) + "Z");
          return !s.cancelled && t >= period.start && t < period.end;
        })}
      />
      <div className="calendar [--fc-page-bg-color:white] dark:[--fc-page-bg-color:#242424] overflow-auto rounded-2xl border">
        <div className="min-w-[590px]">
          <FullCalendar
            ref={calendar}
            plugins={[dayGrid, timeGrid, interaction]}
            locale={fa}
            direction="rtl"
            timeZone="UTC"
            initialDate={day}
            initialView={view}
            views={views}
            now={() => local(new Date().toISOString())}
            headerToolbar={false}
            firstDay={6}
            height={view === "persian" ? "auto" : 620}
            allDaySlot={false}
            moreLinkContent={(info) =>
              "+" + info.num.toLocaleString("fa-IR") + " سانس دیگر"
            }
            dayMaxEvents={3}
            eventTimeFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }}
            scrollTime="07:00:00"
            slotMinTime="00:00:00"
            datesSet={({ view }) => {
              const month = persianMonth(view.calendar.getDate());
              const start =
                  view.type === "persian" ? +month.start : +view.currentStart,
                end = view.type === "persian" ? +month.end : +view.currentEnd;
              setPeriod((prev) =>
                prev.start === start && prev.end === end
                  ? prev
                  : { start, end },
              );
              title(
                view.type === "persian"
                  ? month.start.toLocaleDateString("fa-IR", {
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })
                  : label(view.currentStart) +
                      " تا " +
                      label(new Date(+view.currentEnd - 1)),
              );
            }}
            dayCellContent={(info) =>
              info.date.toLocaleDateString("fa-IR", {
                day: "numeric",
                timeZone: "UTC",
              })
            }
            dayHeaderContent={(info) =>
              info.date.toLocaleDateString("fa-IR", {
                weekday: "short",
                ...(info.view.type === "persian"
                  ? {}
                  : { day: "numeric", month: "short" }),
                timeZone: "UTC",
              })
            }
            events={[
              ...visible.filter((s) => !s.cancelled).map((s) => event(s, s)),
              ...preview.map((s) => event(s)),
            ]}
            eventContent={({ event, timeText }) => (
              <div
                className="custom-calendar-event"
                style={{
                  backgroundColor: event.backgroundColor,
                  color: "#102438",
                }}
              >
                {timeText} {event.title}
              </div>
            )}
            dateClick={(e) => {
              if (active && !mode) {
                choose(e.dateStr.slice(0, 16));
                open("one");
                calendar.current?.getApi().gotoDate(e.date);
              }
            }}
            eventClick={(e) => {
              if (e.event.id !== "preview" && !mode) select(e.event.id);
            }}
          />
        </div>
      </div>
    </div>
  );
}
