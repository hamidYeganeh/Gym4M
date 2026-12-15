import type { UsersFilters } from "./users.dto";
const root = "/api/v1/admin/users";
export const usersEndpoints = {
  create: root,
  permissions: root + "/permissions",
  action: (id: string, action: string) =>
    root + "/" + encodeURIComponent(id) + "/" + action,
  list: ({
    page,
    pageSize,
    role,
    status = "",
    sort = "",
    order = "",
    search,
  }: UsersFilters) =>
    root +
    "?" +
    new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      role,
      status,
      sort,
      order,
      search,
    }),
  detail: (id: string) => root + "/" + encodeURIComponent(id),
};
