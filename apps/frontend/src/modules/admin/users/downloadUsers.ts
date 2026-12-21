import { downloadRows } from "@/features/businesses/download";
import type { UserSummary } from "@repo/api/users/users.dto";
export function downloadUsers(rows: UserSummary[]) {
  const csv = [
    ["نام", "نام خانوادگی", "موبایل", "ایمیل", "شهر", "وضعیت"],
    ...rows.map((r) => [
      r.firstname,
      r.lastname,
      r.phoneNumber,
      r.email,
      r.city,
      r.blocked ? "مسدود" : "فعال",
    ]),
  ];
  return downloadRows(csv, "users");
}
