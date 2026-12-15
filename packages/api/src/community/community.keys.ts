import type { Portal } from "./community.dto";
export const communityKeys = {
  all: ["community"],
  article: (id: string) => ["community", "article", id],
  view: (p: Portal, user: string, club?: string) => [
    "community",
    p,
    user,
    club,
  ],
};
