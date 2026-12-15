import type { UsersFilters } from "./users.dto";
export const usersKeys = {
  permissions: (id: string) => ["admin", "users", "permissions", id],
  all: ["admin", "users"] as const,
  list: (filters: UsersFilters) => ["admin", "users", "list", filters] as const,
  detail: (id: string) => ["admin", "users", "detail", id] as const,
};
