import type { Entry, Reconcile } from "@repo/api/payments/payments.dto";
import type { Fields } from "./ReceiptForm.types";
export function payload(entry: Entry, v: Fields): Reconcile {
  return {
    id: entry.id,
    action: entry.status === "payable" ? "settled" : "refunded",
    receipt: v.receipt,
  };
}
