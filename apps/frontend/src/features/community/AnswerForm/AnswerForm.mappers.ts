import type { Values } from "./AnswerForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "answer", ...values, id: target! };
}
