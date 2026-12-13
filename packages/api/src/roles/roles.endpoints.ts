import type { RoleFilters } from "./roles.dto";
const root = "/api/v1/admin/users/roles";
export const rolesEndpoints = {
  apply: "/api/v1/account/roles",
  list: ({ page, status, role }: RoleFilters) =>
    root +
    "?" +
    new URLSearchParams({
      page: String(page),
      status,
      ...(role ? { role } : {}),
    }),
  detail: (id: string) => root + "/" + encodeURIComponent(id),
};
