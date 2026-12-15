import type { UserSummary } from "@repo/api/users/users.dto";
function quote(value: string) {
  return '"' + value.replace(/^\s*[=+@-]/, "'$&").replaceAll('"', '""') + '"';
}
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
  ]
    .map((row) => row.map(quote).join(","))
    .join("\r\n");
  const link = document.createElement("a");
  link.download = "users.csv";
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
