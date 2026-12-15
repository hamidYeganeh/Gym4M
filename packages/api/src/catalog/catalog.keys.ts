export const catalogKeys = {
  all: ["catalog"] as const,
  history: (id: string) => ["catalog", "history", id] as const,
};
