import { request } from "../http";
import { notificationsEndpoints } from "./notifications.endpoints";
import type { AccountNotification, InboxPortal } from "./notifications.dto";
export const notificationsClient = {
  inbox: (portal: InboxPortal, signal?: AbortSignal) =>
    request<AccountNotification[]>(notificationsEndpoints.inbox(portal), {
      signal,
    }),
};
