import type { Portal } from "./resources.dto";
export const resourceUrl = (p: Portal, k: string) =>
  "/api/v1/" + p + "/resources/" + k;
