import type { Fields } from "./PlanForm.types";
import type { Plan, Detail } from "@repo/api/businesses/businesses.dto";
export const shift = (day: string, n: number) =>
  new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
export function defaults(club: Detail, day: string): Fields {
  const previous = club.slots.find((s) => !s.cancelled);
  return {
    from: day,
    to: shift(day, 6),
    weekdays: club.profile.hours.flatMap((h, i) => (h.closed ? [] : [i])),
    duration: "60",
    gap: "10",
    capacity: String(previous?.capacity ?? 10),
    price: previous ? String(previous.price) : "",
    start: "",
    end: "",
    exclude: [],
    peakStart: "17:00",
    peakEnd: "21:00",
    peakPrice: "",
  };
}
export function payload(v: Fields): Plan {
  return {
    ...v,
    capacity: +v.capacity,
    duration: +v.duration,
    gap: +v.gap,
    price: +v.price,
    start: v.start || undefined,
    end: v.end || undefined,
    peakStart: v.peakPrice ? v.peakStart : undefined,
    peakEnd: v.peakPrice ? v.peakEnd : undefined,
    peakPrice: v.peakPrice ? +v.peakPrice : undefined,
  };
}
