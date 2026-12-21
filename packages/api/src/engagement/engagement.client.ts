import type { Lead, LeadCommand } from "./engagement.dto";
import { request } from "../http";
import { endpoint, featured, reach } from "./engagement.endpoints";
import type { Panel, Command, Items, Result, Featured } from "./engagement.dto";
export const engagement = {
  leads: () => request<Lead[]>("/api/v1/admin/community/leads"),
  writeLead: (body: LeadCommand) =>
    request("/api/v1/admin/community/leads", { method: "POST", body }),
  read: <K extends keyof Items>(p: Panel, k: K, c?: string) =>
    request<Result<K>>(endpoint(p, k, c)),
  save: (p: Panel, body: Command) =>
    request<{ id: string }>(endpoint(p), { method: "POST", body }),
  featured: () => request<Featured>(featured),
  track: (ad: string, clicked: boolean) =>
    request(reach, { method: "POST", body: { ad, clicked } }),
};
