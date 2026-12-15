import type { InboxPortal } from "./notifications.dto";
const inbox = ["notifications", "inbox"] as const;
export const notificationsKeys = {
  inbox,
  user: (portal: InboxPortal, id: string) => [...inbox, portal, id] as const,
};
