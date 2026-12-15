"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "./auth.client";
import { authKeys } from "./auth.keys";
import type { Audience, AuthCommand, ChallengeAction, Phone } from "./auth.dto";
export function useSession(role: Audience) {
  return useQuery({
    queryKey: authKeys.session(role),
    queryFn: ({ signal }) => authClient.session(role, { signal }),
  });
}
export function useChallenge(role: Audience, action: ChallengeAction) {
  return useMutation({
    mutationKey: authKeys.challenge(role, action),
    mutationFn: (body: Phone) => authClient.challenge(role, action, body),
  });
}
// Account sign-in happens in a sheet. Keep mounted observers subscribed across session changes.
function refreshAccount(client: ReturnType<typeof useQueryClient>) {
  client.removeQueries({ type: "inactive" });
  return client.resetQueries({ type: "active" });
}
export function useAuthenticate(role: Audience) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authKeys.authenticate(role),
    mutationFn: (command: AuthCommand) =>
      authClient.authenticate(role, command),
    onSuccess: (session) => {
      if (role === "account") return refreshAccount(client);
      client.removeQueries();
      if (session) client.setQueryData(authKeys.session(role), session);
    },
  });
}
export function useLogout(role: Audience) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authKeys.logout(role),
    mutationFn: () => authClient.logout(role),
    onSuccess: () => {
      if (role !== "account") return client.removeQueries();
      return refreshAccount(client);
    },
  });
}
