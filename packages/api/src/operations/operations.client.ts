import { request } from "../http";
import { paths } from "./operations.endpoints";
import type { Settings, Panel, Access } from "./operations.dto";
export const ops = {
  overview: () => request<Record<string, string>>(paths.overview),
  panel: (search: string) => request<Panel>(paths.panel(search)),
  change: ({ id, body }: Access) =>
    request(paths.user(id), { method: "PATCH", body }),
  save: (body: Settings) => request(paths.settings, { method: "PATCH", body }),
};
