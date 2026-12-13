import { useLogout } from "@repo/api/auth/auth.hooks";
import { toast, Notification } from "@repo/ui/kit";
import type { ReactNode } from "react";
import type { User } from "@/@types/auth";
import AuthContext from "./AuthContext";

export default function AuthProvider({
  children,
  user,
}: {
  children: ReactNode;
  user: User;
}) {
  const logout = useLogout("admin");
  async function signOut() {
    try {
      await logout.mutateAsync();
      window.location.replace("/admin/auth/sign-in");
    } catch {
      void toast.push(
        <Notification
          title="خروج انجام نشد. دوباره تلاش کنید."
          type="danger"
        />,
      );
    }
  }

  return (
    <AuthContext.Provider value={{ user, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
