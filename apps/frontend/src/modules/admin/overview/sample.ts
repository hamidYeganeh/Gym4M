// Simplified Natural Earth 1:10m admin-1 boundaries, public domain.
// https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/
import provinces from "./iran.json";
export const regions = provinces;
export const fa = (n: number) =>
  n.toLocaleString("fa-IR", { maximumFractionDigits: 1 });
import type { ReportRow } from "@repo/api/businesses/businesses.dto";
export const statuses = ["رزرو شده", "لغو شده"];
export type Booking = ReportRow & { day: number; status: number };
const dayIndex = (time: number) => Math.floor((time + 12600000) / 86400000);
export function mapBookings(items: ReportRow[]): Booking[] {
  const today = dayIndex(Date.now());
  return items.map((row) => ({
    ...row,
    day: today - dayIndex(Date.parse(row.date)),
    status: row.cancelled ? 1 : 0,
  }));
}
export function dateLabel(day: number) {
  return new Date(Date.now() - day * 86400000).toLocaleDateString("fa-IR", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Tehran",
  });
}
export function revenue(rows: Booking[]) {
  return rows.reduce(
    (sum, row) => sum + (row.status === 0 ? row.amount : 0),
    0,
  );
}
export function rank(rows: Booking[], field: "province" | "city" | "club") {
  const counts = new Map<string, number>();
  for (const row of rows)
    counts.set(row[field], (counts.get(row[field]) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}
export function metrics(rows: Booking[]) {
  return [
    revenue(rows) / 1e6,
    rows.length,
    new Set(rows.map((row) => row.clubId)).size,
  ];
}
