import type { Values, Payload } from "./RejectForm.types";
export const payload = (v: Values, club: string, id: string): Payload => ({
  action: "status",
  club,
  id,
  state: "rejected",
  reason: v.reason,
});
