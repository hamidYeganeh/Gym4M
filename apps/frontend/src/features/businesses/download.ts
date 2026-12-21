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
  return downloadRows(lines, "clubs");
}

export async function downloadRows(lines: (string | number)[][], name: string) {
  const { Workbook } = await import("exceljs");
  const book = new Workbook();
  const sheet = book.addWorksheet(name, {
    views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }],
  });
  sheet.addRows(lines);
  sheet.columns.forEach((column) => (column.width = 24));
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF185B49" },
  };
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: lines[0]!.length },
  };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));
  link.download = name + ".xlsx";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
