import type { Profile, Timing } from "../businesses/businesses.dto";
export type DiscoveryFilters = {
  maxPrice?: number;
  facility?: string;
  radius?: number;
  lat?: number;
  lng?: number;
  search?: string;
  province?: string;
  city?: string;
  sport?: string;
  page?: number;
  pageSize?: number;
};
export type WindowFilter = { from?: string; to?: string };
export type PublicClub = {
  labels?: Record<string, string> | null;
  fromPrice?: number | null;
  id: string;
  profile: Omit<Profile, "documents">;
};
export type Page = {
  items: PublicClub[];
  total: number;
  page: number;
  pageSize: number;
};
export type AvailableSlot = Timing & {
  trainer?: { id: string; name: string } | null;
  id: string;
  available: number;
};
export type Reservation = {
  club: string;
  cutoff: number;
  cancellable: boolean;
  admitted?: string | null;
  ticket?: string | null;
  payment: string;
  expires: string | null;
  id: string;
  name: string;
  starts: string;
  ends: string;
  price: number;
  cancelled: boolean;
};
export type BookingInput = {
  clubId: string;
  slotId: string;
  code?: string;
  membership?: string;
};

export type CoachOption = {
  name: string;
  club: string;
  title: string;
  cover: string | null;
} & (
  | { id: null }
  | {
      id: string;
      starts: string;
      ends: string;
      capacity: number;
      price: number;
    }
);
