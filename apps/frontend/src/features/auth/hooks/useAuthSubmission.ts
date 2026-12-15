import { useAuthenticate } from "@repo/api/auth/auth.hooks";
import type { AuthCommand, Audience } from "@repo/api/auth/auth.dto";
import { ApiError } from "@repo/api/http";
export function useAuthSubmission(role: Audience) {
  const mutation = useAuthenticate(role);
  const base = "/" + role + "/auth/";
  function submit(command: AuthCommand) {
    mutation.mutate(command, {
      onSuccess(session) {
        if (command.action === "reset-password")
          return window.location.replace(base + "sign-in?reset=1");
        if (session)
          window.location.replace(
            session.requiresPasswordSetup ? base + "set-password" : "/" + role,
          );
      },
      onError(error) {
        if (
          command.action === "set-password" &&
          error instanceof ApiError &&
          error.status === 401
        )
          window.location.replace(base + "sign-in");
      },
    });
  }
  return { submit, pending: mutation.isPending, error: mutation.error };
}
