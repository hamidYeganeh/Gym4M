import type { Fields } from "./ReceptionForm.types";
import type { Change } from "@repo/api/businesses/businesses.dto";
export const payload = (id: string, body: Fields): Change => ({
  kind: "reception",
  id,
  body,
});
