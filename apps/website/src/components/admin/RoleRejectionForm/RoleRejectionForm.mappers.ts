import type {
  RoleDecisionPayload,
  RoleRejectionValues,
} from "./RoleRejectionForm.types";
export function toRejectionPayload({
  reason,
}: RoleRejectionValues): RoleDecisionPayload {
  return { status: "rejected", reason };
}
