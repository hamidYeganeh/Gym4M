"use client";
import { useQuery } from "@tanstack/react-query";
import { notificationsClient } from "./notifications.client";
import { notificationsKeys } from "./notifications.keys";
export function useNotifications() {
  return useQuery({
    queryKey: notificationsKeys.inbox,
    queryFn: ({ signal }) => notificationsClient.inbox(signal),
  });
}
