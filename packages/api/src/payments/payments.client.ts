import { request } from "../http";
import { payments } from "./payments.endpoints";
import type { Portal, Entry, Checkout, Reconcile } from "./payments.dto";
export const paymentsClient = {
  refund: (id: string) =>
    request<{ id: string }>(payments.refund(id), { method: "POST" }),
  payout: (id: string) =>
    request<{ id: string }>(payments.payout(id), { method: "POST" }),
  ledger: (p: Portal) => request<Entry[]>(payments.ledger(p)),
  checkout: (id: string) =>
    request<Checkout>(payments.checkout(id), { method: "POST" }),
  reconcile: ({ id, ...body }: Reconcile) =>
    request<{ id: string }>(payments.reconcile(id), { method: "POST", body }),
};
