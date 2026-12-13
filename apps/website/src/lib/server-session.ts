import { authClient } from "@repo/api/auth/auth.client";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import { ApiError } from "@repo/api/http";
export function sessionCookieName(role: AuthRole) {
  return "gym4me_" + role + "_session";
}
export async function serverSession(role: AuthRole, token?: string) {
  if (!token) return null;
  const origin = process.env.AUTH_BACKEND_ORIGIN;
  if (!origin) throw Error("Missing auth origin");
  try {
    const session = await authClient.session(role, {
      origin,
      cookie: sessionCookieName(role) + "=" + encodeURIComponent(token),
    });
    if (typeof session.requiresPasswordSetup !== "boolean")
      throw Error("Invalid session");
    return session;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
