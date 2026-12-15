const root = "/api/v1/admin/catalog";
export const catalogEndpoints = {
  root,
  item: (id: string) => root + "/" + id,
  history: (id: string) => root + "/" + id + "/history",
};
