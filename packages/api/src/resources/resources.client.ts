import { request } from "../http";
import { resourceUrl } from "./resources.endpoints";
import type { Mutation, Portal, Filters, Page } from "./resources.dto";
export const resourcesClient = {
  history: (p: Portal, k: string, id: string) =>
    request<
      { action: string; created_at: string; record: { name?: string } }[]
    >(resourceUrl(p, k) + "/" + id + "/history"),
  async importSheet(p: Portal, k: string, file: File) {
    const body = new FormData();
    body.append("file", file);
    const result = await fetch(resourceUrl(p, k) + "/import", {
      method: "POST",
      headers: { "X-Gym4Me-Auth": "1" },
      body,
      redirect: "error",
    });
    if (!result.ok) throw Error("Import failed");
  },
  list: (p: Portal, k: string, f: Filters, signal: AbortSignal) =>
    request<Page>(
      resourceUrl(p, k) +
        "?" +
        new URLSearchParams(
          Object.entries(f)
            .filter(([, v]) => v !== undefined)
            .map(([k, v]) => [k, String(v)]),
        ),
      { signal },
    ),
  write: (p: Portal, k: string, { action, id, body }: Mutation) =>
    request(
      resourceUrl(p, k) +
        (id ? "/" + id : "") +
        (["create", "update", "delete"].includes(action) ? "" : "/" + action),
      {
        method: action.includes("delete")
          ? "DELETE"
          : ["restore", "create"].includes(action)
            ? "POST"
            : "PATCH",
        body,
      },
    ),
};
