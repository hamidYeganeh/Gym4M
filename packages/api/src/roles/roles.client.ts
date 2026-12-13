import { request } from "../http";
import { rolesEndpoints } from "./roles.endpoints";
import type {
  RoleRequest,
  RoleDetails,
  RoleDecisionPayload,
  RoleFilters,
  Application,
} from "./roles.dto";
export const rolesClient = {
  list: (filters: RoleFilters, signal?: AbortSignal) =>
    request<RoleRequest[]>(rolesEndpoints.list(filters), { signal }),
  detail: (id: string, signal?: AbortSignal) =>
    request<RoleDetails>(rolesEndpoints.detail(id), { signal }),
  apply: (body: Application) =>
    request<RoleDetails>(rolesEndpoints.apply, { method: "POST", body }),
  decide: (id: string, body: RoleDecisionPayload) =>
    request<RoleDetails>(rolesEndpoints.detail(id), { method: "PATCH", body }),
};
