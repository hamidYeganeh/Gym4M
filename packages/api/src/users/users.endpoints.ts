import type { UsersFilters } from "./users.dto";
const root = "/api/v1/admin/users";
export const usersEndpoints = {
  list: ({ page, pageSize, role, search }: UsersFilters) =>
    root +
    "?" +
    new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      role,
      search,
    }),
  detail: (id: string) => root + "/" + encodeURIComponent(id),
};
