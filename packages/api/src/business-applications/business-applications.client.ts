import { request } from "../http";
import type { Application, ApplicationPage } from "./business-applications.dto";
const admin = "/api/v1/admin/business-applications";
export const applications = {
  submit: (body: Application) =>
    request<{ received: true }>("/api/v1/business-applications", {
      method: "POST",
      body,
    }),
  list: (page: number, signal: AbortSignal) =>
    request<ApplicationPage>(admin + "?page=" + page, { signal }),
  review: (id: string) =>
    request<{ id: string }>(admin + "/" + id, { method: "PATCH" }),
};
