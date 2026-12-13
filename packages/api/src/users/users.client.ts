import { request } from "../http";
import { usersEndpoints } from "./users.endpoints";
import type { UsersFilters, UsersPage, UserDetails } from "./users.dto";
export const usersClient = {
  list: (filters: UsersFilters, signal?: AbortSignal) =>
    request<UsersPage>(usersEndpoints.list(filters), { signal }),
  detail: (id: string, signal?: AbortSignal) =>
    request<UserDetails>(usersEndpoints.detail(id), { signal }),
};
