import type { Values, Payload } from "./AdForm.types";
export const payload = (v: Values, club: string): Payload => ({
  action: "ad",
  club,
  title: v.title,
  copy: v.copy,
  starts: new Date(v.starts).toISOString(),
  ends: new Date(v.ends).toISOString(),
});
