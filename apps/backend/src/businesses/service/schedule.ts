import type { Plan } from '../dto/plan.dto.js';
import type { Profile } from '../dto/club.dto.js';
const minute = 60000;
const minutes = (clock: string) =>
  Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
export function schedule(
  p: Plan,
  profile: Profile,
  existing: { starts: Date; ends: Date }[],
  now: number,
) {
  const items: {
    starts: string;
    ends: string;
    capacity: number;
    price: number;
  }[] = [];
  const excluded = new Set([
    ...p.exclude,
    ...(profile.holidays
      .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15))
      .match(/\d{4}-\d{2}-\d{2}/g) ?? []),
  ]);
  let closed = 0,
    conflicts = 0,
    past = 0;
  for (let day = Date.parse(p.from); day <= Date.parse(p.to); day += 86400000) {
    const date = new Date(day);
    const weekday = (date.getUTCDay() + 1) % 7;
    if (!p.weekdays.includes(weekday)) continue;
    const hours = profile.hours[weekday];
    if (hours.closed || excluded.has(date.toISOString().slice(0, 10))) {
      closed++;
      continue;
    }
    const midnight = day - 210 * minute;
    const from = Math.max(minutes(hours.open), minutes(p.start ?? hours.open));
    const to = Math.min(minutes(hours.close), minutes(p.end ?? hours.close));
    const count = Math.floor((to - from + p.gap) / (p.duration + p.gap));
    for (let i = 0; i < count; i++) {
      const offset = from + i * (p.duration + p.gap);
      const start = midnight + offset * minute,
        end = start + p.duration * minute;
      if (start <= now) {
        past++;
        continue;
      }
      if (
        existing.some(
          (s) =>
            +s.starts < end + p.gap * minute &&
            +s.ends > start - p.gap * minute,
        )
      ) {
        conflicts++;
        continue;
      }
      const price =
        p.peakPrice !== undefined &&
        offset >= minutes(p.peakStart!) &&
        offset < minutes(p.peakEnd!)
          ? p.peakPrice
          : p.price;
      items.push({
        starts: new Date(start).toISOString(),
        ends: new Date(end).toISOString(),
        price,
        capacity: p.capacity,
      });
    }
  }
  return { items, closed, conflicts, past };
}
