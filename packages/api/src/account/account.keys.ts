export const keys = {
  summary: (id: string) => ["account", id] as const,
  queue: ["admin", "account-requests"] as const,
};
