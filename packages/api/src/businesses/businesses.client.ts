import { request, ApiError } from "../http";
import { planUrl, documentUrl, root, target } from "./businesses.endpoints";
import type { Portal, Club, Change, Detail, Option } from "./businesses.dto";
export const api = {
  plan: (p: Portal, id: string, body: import("./businesses.dto").Plan) =>
    request<import("./businesses.dto").Preview>(planUrl(p, id), {
      method: "POST",
      body,
    }),
  async documents(p: Portal, files: File[]) {
    const body = new FormData();
    files.forEach((f) => body.append("file", f));
    const r = await fetch(documentUrl(p), {
      method: "POST",
      headers: { "X-Gym4Me-Auth": "1" },
      body,
      redirect: "error",
    });
    if (!r.ok) throw new ApiError(r.status);
    return (await r.json()) as { id: string }[];
  },
  report: (p: Portal) =>
    request<import("./businesses.dto").ReportRow[]>(root(p, "report")),
  list: (p: Portal) => request<Club[]>(root(p)),
  detail: (p: Portal, id: string) => request<Detail>(root(p, id)),
  options: (p: Portal) => request<Option[]>(root(p, "options")),
  change: (p: Portal, v: Change) =>
    request<{ id: string }>(target(p, v), {
      method: v.kind === "save" && v.id ? "PATCH" : "POST",
      body: v.kind !== "cancel" ? v.body : undefined,
    }),
};
