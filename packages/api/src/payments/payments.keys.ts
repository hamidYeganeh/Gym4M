import type { Portal } from "./payments.dto";
export const keys = {
  all: ["payments"],
  ledger: (p: Portal, user: string) => ["payments", p, user],
};
