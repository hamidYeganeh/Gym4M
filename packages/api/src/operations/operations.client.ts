import { request } from "../http";
import { paths } from "./operations.endpoints";
import type {
  LocationCount,
  LogEntry,
  Settings,
  Panel,
  Access,
} from "./operations.dto";
export const ops = {
  geography: (days: number) => request<LocationCount[]>(paths.geography(days)),
  logs: (q: string, page: number) => request<LogEntry[]>(paths.logs(q, page)),
  overview: () => request<Record<string, string>>(paths.overview),
  panel: (search: string) => request<Panel>(paths.panel(search)),
  change: ({ id, body }: Access) =>
    request(paths.user(id), { method: "PATCH", body }),
  save: (body: Settings) => request(paths.settings, { method: "PATCH", body }),
};
