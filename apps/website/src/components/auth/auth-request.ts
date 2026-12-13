export type AuthRole = "admin" | "business";

export function authRequest(
  role: AuthRole,
  action: string,
  body: Record<string, string> = {},
) {
  return fetch(`/api/v1/${role}/auth/${action}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Gym4Me-Auth": "1",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
}

export const primaryButton =
  "min-h-12 cursor-pointer rounded-full bg-foreground px-5 font-medium text-background hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50";
