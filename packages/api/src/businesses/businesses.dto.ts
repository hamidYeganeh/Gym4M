export type Portal = "admin" | "business";
export type Profile = {
  name: string;
  type: string;
  phone: string; phones?:string[];branchIds?:string[];
  description: string;
  province: string;
  city: string;
  district: string;
  neighborhood: string;
  address: string;
  lat: number | null;
  lng: number | null;
  sports: string[];
  facilities: string[];
  equipment: string[];
  services: string[];
  branches: { name: string; address: string }[];
  hours: { open: string; close: string; closed: boolean }[];
  holidays: string;
  logo: string | null;
  cover: string | null;
  gallery: string[];
  documents: string[];documentFiles?:Record<string,string>;
};
export type Status =
  | "draft"
  | "active"
  | "revision"
  | "pending"
  | "rejected"
  | "suspended"
  | "trash";
export type Club = {
  id: string;
  owner: string;
  version: number;
  status: Status;
  profile: Omit<Profile, "documents">;
  ownerName: string;
  coaches?: string[];
  slots: number;
  bookings: number;
  today?: { capacity: number; used: number; admitted: number };
};
export type Timing = {
  starts: string;
  ends: string;
  capacity: number;
  price: number;
};
export type Booking = {
  ticket: string | null;
  admitted: string | null;
  desk: boolean;
  ends: string;
  payment: string;
  id: string;
  starts: string;
  price: number;
  name: string;
  cancelled: boolean;
};
export type Detail = Pick<Club, "id" | "owner" | "version" | "status"> & {
  profile: Profile;
  asOf: string;
  canManage: boolean;
  members: { id: string; name: string; reception: boolean }[];
  events: { actor: string; action: string; reason: string; date: string }[];
  slots: (Timing & { id: string; booked: number; cancelled: boolean })[];
  bookings: Booking[];
};
export type Option = {
  id: string;
  name: string;
  kind: string;
  parent: string | null;
};
export type Reception =
  | { action: "desk"; phone: string; slot: string }
  | { action: "admit"; ticket: string }
  | { action: "cancel"; booking: string }
  | {
      action: "staff";
      phone: string;
      level: "manager" | "reception" | "remove";
    };
export type Change =
  | { kind: "reception"; id: string; body: Reception }
  | {
      kind: "save";
      id?: string;
      body: {
        profile: Profile;
        owner?: string;
        managers?: string[];
        version?: number;
      };
    }
  | {
      kind: "status";
      id: string;
      body: { action: string; reason: string; version: number };
    }
  | { kind: "slots"; id: string; body: Timing }
  | { kind: "cancel"; id: string; slot: string };

export type ReportRow = {
  id: string;
  date: string;
  clubId: string;
  club: string;
  city: string;
  province: string;
  customer: string;
  amount: number;
  cancelled: boolean;
};

export type Plan = {
  from: string;
  to: string;
  weekdays: number[];
  duration: number;
  gap: number;
  capacity: number;
  price: number;
  start?: string;
  end?: string;
  exclude: string[];
  peakStart?: string;
  peakEnd?: string;
  peakPrice?: number;
  confirm?: string;
};
export type Preview = {
  items: Timing[];
  closed: number;
  conflicts: number;
  past: number;
  digest: string;
  published: boolean;
};
