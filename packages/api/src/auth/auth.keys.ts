import type { Audience, ChallengeAction } from "./auth.dto";
export const authKeys = {
  session: (role: Audience) => ["auth", role, "session"] as const,
  challenge: (role: Audience, action: ChallengeAction) =>
    ["auth", role, action] as const,
  authenticate: (role: Audience) => ["auth", role, "authenticate"] as const,
  logout: (role: Audience) => ["auth", role, "logout"] as const,
};
