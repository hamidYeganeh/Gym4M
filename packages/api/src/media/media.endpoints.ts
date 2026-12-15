import type { Portal } from "../resources/resources.dto";
export const mediaUrl = (p: Portal, id = "", suffix = "") =>
  "/api/v1/" +
  p +
  "/media" +
  (id ? "/" + id : "") +
  (suffix ? "/" + suffix : "");
