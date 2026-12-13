import { request } from "../http";
import { notificationsEndpoints } from "./notifications.endpoints";
import type { AccountNotification } from "./notifications.dto";
export const notificationsClient = {
  inbox: (signal?: AbortSignal) =>
    request<AccountNotification[]>(notificationsEndpoints.inbox, { signal }),
};
