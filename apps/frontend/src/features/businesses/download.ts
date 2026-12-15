import type { Club } from "@repo/api/businesses/businesses.dto";
import { states } from "./labels";
export function download(clubs: Club[]) {
  const lines = [
    ["باشگاه", "مالک", "استان", "شهر", "نوع", "وضعیت"],
    ...clubs.map((c) => [
      c.profile.name,
      c.ownerName,
      c.profile.province,
      c.profile.city,
      c.profile.type,
      states[c.status],
    ]),
  ];
  downloadRows(lines, "clubs");
}
export function downloadRows(lines: string[][], name: string) {
  const csv = lines
    .map((row) =>
      row
        .map(
          (v) =>
            '"' + v.replace(/^\s*[+=@-]/, "'$&").replaceAll('"', '""') + '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
