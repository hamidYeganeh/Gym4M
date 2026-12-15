const root = "/api/v1/admin/operations";
export const paths = {
  overview: "/api/v1/admin/overview",
  panel: (q: string) => root + "?search=" + encodeURIComponent(q),
  user: (id: string) => root + "/users/" + id,
  settings: root + "/settings",
};
