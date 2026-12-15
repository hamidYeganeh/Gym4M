import type { Action, Portal, Dashboard } from "./community.dto";
import { articlePath, endpoint } from "./community.endpoints";
import { request } from "../http";
export const communityClient = {
  article: (id: string) =>
    request<import("./community.dto").Article>(articlePath(id)),
  view: (p: Portal, club?: string) => request<Dashboard>(endpoint(p, club)),
  submit: (p: Portal, body: Action) =>
    request<{ affected: number }>(endpoint(p), { method: "POST", body }),
};
