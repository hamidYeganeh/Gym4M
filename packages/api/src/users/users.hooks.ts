"use client";
import { keys } from "../operations/operations.keys";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

export function useSaveUser() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: usersClient.save,
    onSuccess: async () => {
      await Promise.all(
        [usersKeys.all, keys.overview, ["operations"]].map((queryKey) =>
          cache.invalidateQueries({ queryKey }),
        ),
      );
    },
  });
}

import { useSession } from "../auth/auth.hooks";
export function usePermissions(portal: "admin" | "business" = "admin") {
  const id = useSession(portal).data?.user.id ?? "";
  const { data = [] } = useQuery({
    queryKey: usersKeys.permissions(id),
    queryFn: usersClient.permissions,
    enabled: !!id && portal === "admin",
  });
  return (permission: string) =>
    data.includes("*") || data.includes(permission);
}
export function useUserAction() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: usersClient.action,
    onSuccess: () =>
      Promise.all(
        [usersKeys.all, keys.overview, ["operations"], ["clubs"]].map(
          (queryKey) => cache.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
