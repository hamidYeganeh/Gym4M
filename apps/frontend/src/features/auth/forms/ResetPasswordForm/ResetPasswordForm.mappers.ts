import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { ResetPasswordValues } from "./ResetPasswordForm.types";
export function toCommand(
  { code, password }: ResetPasswordValues,
  challengeId: string,
): AuthCommand {
  return {
    action: "reset-password",
    payload: { challengeId, code, newPassword: password },
  };
}
