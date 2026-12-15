import type { DiscoveryFilters, WindowFilter } from "./discovery.dto";
export const keys = {
  list: (filters: DiscoveryFilters) => ["discovery", "list", filters],
  club: (id: string) => ["discovery", "club", id],
  slots: (id: string, v: WindowFilter) => ["discovery", "slots", id, v],
  bookings: (user: string) => ["discovery", "bookings", user],
};
