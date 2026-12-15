import { request } from "../http";
import { usersEndpoints } from "./users.endpoints";
import type {
  UsersFilters,
  UsersPage,
  ProfileInput,
  UserDetails,
} from "./users.dto";
export const usersClient = {
  permissions: () => request<string[]>(usersEndpoints.permissions),
  action: ({
    id,
    action,
  }: {
    id: string;
    action: import("./users.dto").UserAction;
  }) =>
    request<{ id: string }>(usersEndpoints.action(id, action), {
      method: "POST",
    }),
  save: ({ id, body }: { id?: string; body: ProfileInput }) =>
    request<{ id: string }>(
      id ? usersEndpoints.detail(id) : usersEndpoints.create,
      { method: id ? "PATCH" : "POST", body },
    ),
  list: (filters: UsersFilters, signal?: AbortSignal) =>
    request<UsersPage>(usersEndpoints.list(filters), { signal }),
  detail: (id: string, signal?: AbortSignal) =>
    request<UserDetails>(usersEndpoints.detail(id), { signal }),
};
