import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { OtpValues } from "./OtpForm.types";
export function toCommand(
  { code }: OtpValues,
  challengeId: string,
  recovery = false,
): AuthCommand {
  return {
    action: recovery ? "reset/verify" : "otp/confirm",
    payload: { challengeId, code },
  };
}
