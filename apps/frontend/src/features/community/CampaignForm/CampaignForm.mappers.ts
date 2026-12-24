import type { Values } from "./CampaignForm.types";
import type { Action } from "@repo/api/community/community.dto";
export function payload(
  values: Values,
  club?: string,
  target?: string,
): Action {
  return { action: "campaign", ...values,club:values.club||undefined };
}
