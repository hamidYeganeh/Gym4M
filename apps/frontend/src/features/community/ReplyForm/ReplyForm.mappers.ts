import type { Values } from "./ReplyForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "reply", ...values, club: club!, id: target! };
}
