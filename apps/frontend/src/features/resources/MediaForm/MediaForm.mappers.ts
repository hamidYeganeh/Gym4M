import type { Values } from "./MediaForm.types";
import type { MediaAction } from "@repo/api/media/media.dto";
export const payload = (id: string, v: Values): MediaAction => ({
  id,
  action: "edit",
  description: v.description,
});
