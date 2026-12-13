import type { AuthCommand } from "@repo/api/auth/auth.dto";
import type { SignInValues } from "./SignInForm.types";
export function toCommand(
  { identifier, password }: SignInValues,
  admin: boolean,
): AuthCommand {
  return {
    action: "login",
    payload: admin
      ? { username: identifier, password }
      : { phoneNumber: identifier, password },
  };
}
