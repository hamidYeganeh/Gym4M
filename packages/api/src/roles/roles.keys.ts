import type { RoleFilters } from "./roles.dto";
export const rolesKeys = {
  all: ["roles"] as const,
  list: (filters: RoleFilters) => ["roles", "list", filters] as const,
  detail: (id: string) => ["roles", "detail", id] as const,
  apply: ["roles", "apply"] as const,
  decide: (id: string) => ["roles", "decide", id] as const,
};
