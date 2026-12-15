"use client";
import { useQuery } from "@tanstack/react-query";
import { notificationsClient } from "./notifications.client";
import { notificationsKeys } from "./notifications.keys";
import type { InboxPortal } from "./notifications.dto";
export function useNotifications(
  user: string,
  portal: InboxPortal = "account",
) {
  return useQuery({
    queryKey: notificationsKeys.user(portal, user),
    enabled: !!user,
    refetchInterval: 60000,
    queryFn: ({ signal }) => notificationsClient.inbox(portal, signal),
  });
}
