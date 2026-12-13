"use client";
import { useQuery } from "@tanstack/react-query";
import { usersKeys } from "./users.keys";
import { usersClient } from "./users.client";
import type { UsersFilters } from "./users.dto";
export function useUsers(filters: UsersFilters) {
  return useQuery({
    queryKey: usersKeys.list(filters),
    queryFn: ({ signal }) => usersClient.list(filters, signal),
  });
}
export function useUserDetails(id: string) {
  return useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: ({ signal }) => usersClient.detail(id, signal),
    enabled: !!id,
  });
}
