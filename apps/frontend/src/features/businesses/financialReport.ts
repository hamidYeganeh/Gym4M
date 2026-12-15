import type { Entry } from "@repo/api/payments/payments.dto";
import { paymentLabels } from "./paymentLabels";

import { date } from "./labels";
export const earned = (e: Entry) =>
  ["paid", "settled", "payable"].includes(e.status);
export const fee = (e: Entry) => (earned(e) ? Number(e.fee) / 10 : 0);
export const net = (e: Entry) => (earned(e) ? Number(e.rial) / 10 - fee(e) : 0);
export async function exportLedger(rows: Entry[]) {
  const { Workbook } = await import("exceljs");
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet("Payments", {
    views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }],
  });
  sheet.addRows([
    [
      "سفارش",
      "باشگاه",
      "وضعیت",
      "کل (تومان)",
      "کمیسیون",
      "خالص",
      "تاریخ",
      "مرجع",
      "رسید",
    ],
    ...rows.map((e) => [
      e.id,
      e.club,
      paymentLabels[e.status],
      Number(e.rial) / 10,
      fee(e),
      net(e),
      date(e.date),
      e.reference || "",
      e.receipt || "",
    ]),
  ]);
  sheet.getRow(1).font = { bold: true };
  sheet.columns.forEach((c) => {
    c.width = 24;
  });
  sheet.autoFilter = "A1:I1";
  const a = document.createElement("a");
  a.download = "payments.xlsx";
  a.href = URL.createObjectURL(new Blob([await workbook.xlsx.writeBuffer()]));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
