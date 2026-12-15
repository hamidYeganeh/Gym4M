import type { Values } from "./TermsForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "terms", ...values, club: club! };
}
