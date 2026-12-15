import type { Panel, Items } from "./engagement.dto";
export const panelKey = (p: Panel, k: keyof Items, c?: string) =>
  ["engagement", p, k, c] as const;
export const featuredKey = ["featured"] as const;
