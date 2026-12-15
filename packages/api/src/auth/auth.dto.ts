export type AuthRole = "admin" | "business";
export type Audience = AuthRole | "account";
export type Session = {
  user: {
    id: string;
    firstname: string;
    lastname: string;
    birthdate: string | null;
    phoneNumber: string;
    roles: string[];
  };
  requiresPasswordSetup: boolean;
  needsPasswordSetup?: boolean;
};
export type Challenge = { challengeId: string };
export type Phone = { phoneNumber: string };
export type Verification = Challenge & { code: string };
export type Credentials = ({ username: string } | Phone) & { password: string };
export type NewPassword = { newPassword: string };
export type AuthCommand =
  | { action: "login"; payload: Credentials }
  | { action: "otp/confirm" | "reset/verify"; payload: Verification }
  | { action: "reset-password"; payload: Verification & NewPassword }
  | { action: "set-password"; payload: NewPassword };
export type ChallengeAction = "otp" | "forgot-password";
