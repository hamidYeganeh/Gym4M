import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { OtpValues } from "./OtpForm.types";
export function toCommand(
  { code }: OtpValues,
  challengeId: string,
): AuthCommand {
  return { action: "otp/confirm", payload: { challengeId, code } };
}
