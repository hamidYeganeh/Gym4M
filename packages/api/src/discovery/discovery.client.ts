import { request } from "../http";
import { discoveryEndpoints as urls } from "./discovery.endpoints";
import type {
  DiscoveryFilters,
  WindowFilter,
  BookingInput,
  AvailableSlot,
  Reservation,
  PublicClub,
  Page,
} from "./discovery.dto";
export const discoveryClient = {
  coach: (id: string) =>
    request<import("./discovery.dto").CoachOption[]>(
      "/api/v1/discovery/coach/" + encodeURIComponent(id),
    ),
  list: (filters: DiscoveryFilters = {}) => request<Page>(urls.list(filters)),
  club: (id: string) => request<PublicClub>(urls.club(id)),
  slots: (id: string, filters: WindowFilter = {}) =>
    request<AvailableSlot[]>(urls.slots(id, filters)),
  reserve: (v: BookingInput) =>
    request<{ id: string; expires: string | null }>(urls.reserve(v), {
      method: "POST",
      body: { code: v.code, membership: v.membership },
    }),
  bookings: () => request<Reservation[]>(urls.bookings),
  cancel: (id: string) =>
    request<{ id: string }>(urls.cancel(id), { method: "POST" }),
};
