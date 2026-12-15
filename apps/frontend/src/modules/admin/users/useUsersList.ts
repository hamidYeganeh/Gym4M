import { useEffect, useState } from "react";
import { useUsers } from "@repo/api/users/users.hooks";
import type { UsersFilters } from "@repo/api/users/users.dto";
export function useUsersList(trash = false) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<UsersFilters>({
    status: trash ? "trash" : "",
    page: 1,
    pageSize: 10,
    role: "",
    search: "",
  });
  useEffect(() => {
    const term = search.trim();
    if (term === filters.search) return;
    const timer = setTimeout(
      () => setFilters((current) => ({ ...current, search: term, page: 1 })),
      300,
    );
    return () => clearTimeout(timer);
  }, [search, filters.search]);
  const query = useUsers(filters);
  function changeFilters(changes: Partial<UsersFilters>) {
    setFilters((current) => ({ ...current, page: 1, ...changes }));
  }
  return { query, filters, changeFilters, search, setSearch };
}
