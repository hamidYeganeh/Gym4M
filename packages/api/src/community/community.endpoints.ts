import type { Portal } from "./community.dto";
export const articlePath = (id: string) =>
  "/api/v1/discovery/community/pages/" + encodeURIComponent(id);
export const endpoint = (portal: Portal, club?: string) =>
  "/api/v1/" +
  portal +
  "/community" +
  (club ? "?club=" + encodeURIComponent(club) : "");
