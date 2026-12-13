import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { SetPasswordValues } from "./SetPasswordForm.types";
export function toCommand({ password }: SetPasswordValues): AuthCommand {
  return { action: "set-password", payload: { newPassword: password } };
}
