"use client";

import { useLogout } from "@repo/api/auth/auth.hooks";
import type { AuthRole } from "@repo/api/auth/auth.dto";
const primaryButton =
  "min-h-12 cursor-pointer rounded-full bg-foreground px-5 font-medium text-background hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50";

export function PortalSignOut({ role }: { role: AuthRole }) {
  const { mutate, isPending: pending, isError: failed } = useLogout(role);
  function signOut() {
    mutate(undefined, {
      onSuccess: () => window.location.replace("/" + role + "/auth/sign-in"),
    });
  }
  return (
    <div className="shrink-0 text-right">
      <button className={primaryButton} disabled={pending} onClick={signOut}>
        {pending ? "Signing out..." : "Sign out"}
      </button>
      {failed && (
        <p role="alert" className="mt-2 text-sm">
          Could not sign out. Try again.
        </p>
      )}
    </div>
  );
}
