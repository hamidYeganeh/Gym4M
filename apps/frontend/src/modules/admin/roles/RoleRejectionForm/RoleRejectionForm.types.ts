import type { z } from "zod";
import type { roleRejectionSchema } from "./RoleRejectionForm.schema";
export type RoleRejectionValues = z.infer<typeof roleRejectionSchema>;
import type { RoleDecisionPayload } from "@repo/api/roles/roles.dto";
export type { RoleDecisionPayload };
export type RoleRejectionFormProps = {
  saving: boolean;
  onSubmit: (payload: RoleDecisionPayload) => Promise<void>;
};
