import type { Fields } from "./SlotForm.types";
export const payload = (v: Fields) => ({
  starts: new Date(v.starts + "+03:30").toISOString(),
  ends: new Date(v.ends + "+03:30").toISOString(),
  capacity: +v.capacity,
  price: +v.price,
});
