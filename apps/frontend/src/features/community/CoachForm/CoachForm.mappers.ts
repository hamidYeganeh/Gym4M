import type { Values } from "./CoachForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "coach", ...values, club: club! };
}
