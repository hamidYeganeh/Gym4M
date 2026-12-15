import type { Portal } from "./businesses.dto";
export const keys = {
  report: (p: Portal, id: string) => ["clubs", p, id, "report"],
  list: (p: Portal, user: string) => ["clubs", p, user] as const,
  detail: (p: Portal, user: string, id: string) =>
    ["clubs", p, user, "detail", id] as const,
  options: (p: Portal, user: string) => ["clubs", p, user, "options"] as const,
};
