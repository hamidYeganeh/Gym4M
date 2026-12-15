import type { Values } from "./PublishForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "publish", ...(target ? { id: target } : {}), ...values };
}
