"use client";

import { useState } from "react";
import { authRequest, primaryButton, type AuthRole } from "./auth-request";

export function PortalSignOut({ role }: { role: AuthRole }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await authRequest(role, "logout");
      if (!response.ok) throw new Error("Sign-out failed");
      window.location.replace(`/${role}/auth/sign-in`);
    } catch {
      setFailed(true);
      setPending(false);
    }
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
