import type { Portal } from "./payments.dto";
export const payments = {
  refund: (id: string) =>
    "/api/v1/admin/payments/" + encodeURIComponent(id) + "/refund",
  payout: (id: string) =>
    "/api/v1/business/payments/" + encodeURIComponent(id) + "/request",
  ledger: (p: Portal) => "/api/v1/" + p + "/payments",
  reconcile: (id: string) =>
    "/api/v1/admin/payments/" + encodeURIComponent(id) + "/reconcile",
  checkout: (id: string) =>
    "/api/v1/payments/bookings/" + encodeURIComponent(id),
};
