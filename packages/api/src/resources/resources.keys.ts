import type { Portal, Filters } from "./resources.dto";
export const resourceKeys = {
  list: (p: Portal, user: string, k: string, f: Filters) =>
    ["resources", p, user, k, f] as const,
};
