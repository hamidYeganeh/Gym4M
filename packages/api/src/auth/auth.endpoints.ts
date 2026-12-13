import type { Audience, AuthCommand, ChallengeAction } from "./auth.dto";
export const authEndpoint = (
  role: Audience,
  action: AuthCommand["action"] | ChallengeAction | "session" | "logout",
) => "/api/v1/" + role + "/auth/" + action;
