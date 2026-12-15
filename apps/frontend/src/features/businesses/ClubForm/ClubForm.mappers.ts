import type {
  Detail,
  Change,
  Portal,
} from "@repo/api/businesses/businesses.dto";
import type { Fields } from "./ClubForm.types";
export function defaults(c?: Detail): Fields {
  return {
    name: "",
    type: "",
    description: "",
    phone: "",
    province: "",
    city: "",
    district: "",
    neighborhood: "",
    address: "",
    lat: null,
    lng: null,
    sports: [],
    facilities: [],
    equipment: [],
    services: [],
    branches: [],
    hours: Array.from({ length: 7 }, () => ({
      open: "08:00",
      close: "22:00",
      closed: false,
    })),
    holidays: "",
    logo: null,
    cover: null,
    gallery: [],
    documents: [],
    ...c?.profile,
    owner: c?.owner ?? "",
    managers: c?.members.filter((m) => m.id !== c.owner).map((m) => m.id) ?? [],
  };
}
export function payload(v: Fields, p: Portal, c?: Detail): Change {
  const { owner, managers, ...profile } = v;
  return {
    kind: "save",
    id: c?.id,
    body: {
      profile,
      version: c?.version,
      ...(p === "admin" ? { owner, managers } : {}),
    },
  };
}
