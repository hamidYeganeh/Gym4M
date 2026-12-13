"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersKeys } from "../users/users.keys";
import { rolesClient } from "./roles.client";
import { rolesKeys } from "./roles.keys";
import type { RoleDecisionPayload, RoleFilters } from "./roles.dto";
import { notificationsKeys } from "../notifications/notifications.keys";
export function useRoleRequests(filters: RoleFilters) {
  return useQuery({
    queryKey: rolesKeys.list(filters),
    queryFn: ({ signal }) => rolesClient.list(filters, signal),
  });
}
export function useRoleDetails(id: string) {
  return useQuery({
    queryKey: rolesKeys.detail(id),
    queryFn: ({ signal }) => rolesClient.detail(id, signal),
    enabled: !!id,
  });
}
export function useApplyForRole() {
  const client = useQueryClient();
  return useMutation({
    mutationKey: rolesKeys.apply,
    mutationFn: rolesClient.apply,
    onSuccess: () => client.invalidateQueries({ queryKey: rolesKeys.all }),
  });
}
export function useRoleDecision(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: rolesKeys.decide(id),
    mutationFn: (payload: RoleDecisionPayload) =>
      rolesClient.decide(id, payload),
    onSuccess: (item) => {
      client.setQueryData(rolesKeys.detail(id), item);
    },
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: usersKeys.all }),
        client.invalidateQueries({ queryKey: rolesKeys.all }),
        client.invalidateQueries({ queryKey: notificationsKeys.inbox }),
      ]);
    },
  });
}
