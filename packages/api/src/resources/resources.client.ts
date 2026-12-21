import { request } from "../http";
import { resourceUrl } from "./resources.endpoints";
import type {
  ResourceDetails,
  Mutation,
  Portal,
  Filters,
  Page,
} from "./resources.dto";
export const resourcesClient = {
  detail: (p: Portal, k: string, id: string) =>
    request<ResourceDetails>(resourceUrl(p, k) + "/" + id),
  history: (p: Portal, k: string, id: string) =>
    request<
      { action: string; created_at: string; record: { name?: string } }[]
    >(resourceUrl(p, k) + "/" + id + "/history"),
  seed: (p: Portal, k: string) =>
    request<{ count: number }>(resourceUrl(p, k) + "/seed", { method: "POST" }),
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
