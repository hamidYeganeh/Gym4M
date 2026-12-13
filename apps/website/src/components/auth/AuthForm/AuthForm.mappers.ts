import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { AuthFormProps, AuthFormValues } from "./AuthForm.types";
export const normalizeDigits = (s: string) =>
  s
    .trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) =>
      String(d.charCodeAt(0) & 15),
    );

export function toChallengePayload(phone: string) {
  return { phoneNumber: normalizeDigits(phone) };
}
export function toAuthRequest(
  { role, screen }: Pick<AuthFormProps, "role" | "screen">,
  values: AuthFormValues,
  challengeId: string,
): AuthCommand {
  if (screen === "sign-in")
    return {
      action: "login",
      payload: {
        ...(role === "admin"
          ? { username: normalizeDigits(values.phone) }
          : toChallengePayload(values.phone)),
        password: values.password,
      },
    };
  if (screen === "set-password")
    return { action: screen, payload: { newPassword: values.password } };
  const verification = { challengeId, code: normalizeDigits(values.code) };
  if (screen === "otp") return { action: "otp/confirm", payload: verification };
  return {
    action: "reset-password",
    payload: { ...verification, newPassword: values.password },
  };
}
