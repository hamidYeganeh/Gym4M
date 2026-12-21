import {
  ListTools,
  useRouteValue,
  useOrder,
} from "@/features/portal/ListTools";
import { useEffect, useState } from "react";
import { useUsers } from "@repo/api/users/users.hooks";
import type { UsersFilters } from "@repo/api/users/users.dto";
export function useUsersList(trash = false) {
  const [search, setSearch] = useRouteValue<string>("search", "");
  const [role, setRole] = useRouteValue<UsersFilters["role"]>("role", "");
  const [status, setStatus] = useRouteValue<
    NonNullable<UsersFilters["status"]>
  >("status", "");
  const [paging, setPaging] = useState<Partial<UsersFilters>>({});
  const filters: UsersFilters = {
    page: 1,
    pageSize: 10,
    ...paging,
    search: search.trim(),
    role,
    status: trash ? "trash" : status === "trash" ? "" : status,
  };
  const query = useUsers(filters);
  function changeFilters({ role, status, ...changes }: Partial<UsersFilters>) {
    if (role !== undefined) setRole(role);
    if (status !== undefined && !trash) setStatus(status);
    setPaging((old) => ({ ...old, page: 1, ...changes }));
  }
  return {
    query,
    filters,
    changeFilters,
    search,
    setSearch: (v: string) => {
      setSearch(v);
      changeFilters({});
    },
  };
}
