import type { InboxPortal } from "./notifications.dto";
export const notificationsEndpoints = {
  inbox: (portal: InboxPortal) => "/api/v1/" + portal + "/notifications",
};
