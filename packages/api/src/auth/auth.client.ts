import { postWithoutResponse, request, type RequestOptions } from "../http";
import { authEndpoint } from "./auth.endpoints";
import type {
  Audience,
  AuthCommand,
  Challenge,
  ChallengeAction,
  Phone,
  Session,
} from "./auth.dto";
export const authClient = {
  session: (role: Audience, options?: RequestOptions) =>
    request<Session>(authEndpoint(role, "session"), options),
  challenge: (role: Audience, action: ChallengeAction, body: Phone) =>
    request<Challenge>(authEndpoint(role, action), { method: "POST", body }),
  authenticate: (
    role: Audience,
    { action, payload }: AuthCommand,
  ): Promise<Session | void> => {
    const path = authEndpoint(role, action);
    if (action === "reset-password") return postWithoutResponse(path, payload);
    return request<Session>(path, { method: "POST", body: payload });
  },
  logout: (role: Audience) => postWithoutResponse(authEndpoint(role, "logout")),
};
