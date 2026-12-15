import type { Portal, Change } from "./businesses.dto";
export const root = (p: Portal, id?: string) =>
  "/api/v1/" + p + "/businesses" + (id ? "/" + encodeURIComponent(id) : "");
export const clubImage = (p: Portal, id: string, image: string) =>
  root(p, id) + "/images/" + encodeURIComponent(image);
export const target = (p: Portal, v: Change) =>
  root(p, v.id) +
  (v.kind === "save"
    ? ""
    : v.kind === "cancel"
      ? "/slots/" + encodeURIComponent(v.slot) + "/cancel"
      : "/" + v.kind);

export const documentUrl = (p: Portal, id?: string) =>
  root(p, "documents") + (id ? "/" + encodeURIComponent(id) : "");

export const planUrl = (p: Portal, id: string) => root(p, id) + "/slots/plan";
