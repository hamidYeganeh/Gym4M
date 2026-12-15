import { request } from "../http";
import { urls } from "./account.endpoints";
import type {
  Summary,
  Profile,
  Ticket,
  Decision,
  Pending,
  Change,
} from "./account.dto";
export const accountClient = {
  summary: (signal: AbortSignal) => request<Summary>(urls.profile, { signal }),
  profile: (body: Profile) => request(urls.profile, { method: "PATCH", body }),
  submit: (body: Ticket) => request(urls.submit, { method: "POST", body }),
  phone: (body: { phoneNumber: string }) =>
    request<{ id: string }>(urls.phone, { method: "POST", body }),
  confirm: (body: Change) => request(urls.confirm, { method: "POST", body }),
  logout: () => request(urls.logout, { method: "POST" }),
  queue: (signal: AbortSignal) => request<Pending[]>(urls.queue, { signal }),
  resolve: ({ id, body }: { id: string; body: Decision }) =>
    request(urls.resolve(id), { method: "PATCH", body }),
};
