import type {
  DiscoveryFilters,
  WindowFilter,
  BookingInput,
} from "./discovery.dto";
const root = "/api/v1/discovery";
const club = (id: string) => root + "/club/" + encodeURIComponent(id);
const query = (v: DiscoveryFilters | WindowFilter) =>
  new URLSearchParams(
    Object.entries(v)
      .filter(([, val]) => val !== undefined)
      .map(([k, val]) => [k, String(val)]),
  ).toString();
export const discoveryEndpoints = {
  list: (v: DiscoveryFilters) => root + "/club?" + query(v),
  club,
  image: (id: string, image: string) =>
    club(id) + "/images/" + encodeURIComponent(image),
  slots: (id: string, v: WindowFilter) => club(id) + "/slots?" + query(v),
  reserve: (v: BookingInput) =>
    club(v.clubId) + "/slots/" + encodeURIComponent(v.slotId) + "/bookings",
  bookings: root + "/bookings",
  cancel: (id: string) =>
    root + "/bookings/" + encodeURIComponent(id) + "/cancel",
};
