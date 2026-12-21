const root = "/api/v1/admin/operations";
export const paths = {
  geography: (days: number) => root + "/geography?days=" + days,
  logs: (q: string, page: number) =>
    root + "/logs?q=" + encodeURIComponent(q) + "&page=" + page,
  overview: "/api/v1/admin/overview",
  panel: (q: string) => root + "?search=" + encodeURIComponent(q),
  user: (id: string) => root + "/users/" + id,
  settings: root + "/settings",
};
