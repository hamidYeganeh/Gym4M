import { request } from "../http";
import type { Entry, EntryInput, Revision } from "./catalog.dto";
import { catalogEndpoints as url } from "./catalog.endpoints";
export const catalogClient = {
  list: (signal?: AbortSignal) => request<Entry[]>(url.root, { signal }),
  history: (id: string, signal?: AbortSignal) =>
    request<Revision[]>(url.history(id), { signal }),
  save: ({ id, body }: { id?: string; body: EntryInput }) =>
    request<Entry>(id ? url.item(id) : url.root, {
      method: id ? "PATCH" : "POST",
      body,
    }),
};
