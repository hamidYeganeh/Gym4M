import type { Panel, Items } from "./engagement.dto";
export const endpoint = (p: Panel, k?: keyof Items, c?: string) =>
  "/api/v1/" +
  p +
  "/community/engagement" +
  (k ? "/" + k : "") +
  (c ? "?club=" + encodeURIComponent(c) : "");
export const featured = "/api/v1/discovery/community/featured",
  reach = "/api/v1/account/community/reach";
