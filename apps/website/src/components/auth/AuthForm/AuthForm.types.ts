import type { z } from "zod";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import type { messages } from "../messages";
import type { authFields } from "./AuthForm.schema";
export type Screen =
  "sign-in" | "otp" | "forgot-password" | "reset-password" | "set-password";

export type AuthFormProps = {
  role: AuthRole;
  screen: Screen;
  resetComplete: boolean;
  resetId?: string;
};
export type AuthFormValues = z.infer<typeof authFields>;
export type AuthMessages = (typeof messages)[keyof typeof messages];
export type AuthError = "invalid" | "failed" | "limit";
