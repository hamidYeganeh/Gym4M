import type { Booking, Detail } from "@repo/api/businesses/businesses.dto";
import { date } from "./labels";
import { paymentLabels } from "./paymentLabels";
import { downloadRows } from "./download";
const localDay = (s: string) =>
  new Date(s).toLocaleDateString("en-CA", { timeZone: "Asia/Tehran" });
export const status = (b: Booking) =>
  b.cancelled
    ? b.desk
      ? "لغو حضوری"
      : paymentLabels[b.payment] || "لغو شده"
    : b.admitted
      ? "پذیرش شده"
      : b.desk
        ? "پرداخت حضوری"
        : paymentLabels[b.payment];
export function summary(club: Detail) {
  const today = localDay(club.asOf);
  const slots = club.slots.filter(
    (s) => !s.cancelled && localDay(s.starts) === today,
  );
  const capacity = slots.reduce((n, s) => n + s.capacity, 0);
  const used = slots.reduce((n, s) => n + s.booked, 0);
  const bookings = club.bookings.filter(
    (b) => !b.cancelled && localDay(b.starts) === today,
  );
  return [
    ["ظرفیت آزاد امروز", capacity - used],
    ["رزرو و نگهداشت", used],
    ["ورود امروز", bookings.filter((b) => b.admitted).length],
    [
      "دریافت حضوری (تومان)",
      bookings.reduce((n, b) => (b.desk ? n + b.price : n), 0),
    ],
  ] as const;
}
export function exportBookings(rows: Booking[]) {
  downloadRows(
    [
      ["ورزشکار", "سانس", "وضعیت", "مبلغ (تومان)", "ورود"],
      ...rows.map((b) => [
        b.name,
        date(b.starts),
        status(b),
        String(b.price),
        b.admitted ? date(b.admitted) : "",
      ]),
    ],
    "bookings",
  );
}
