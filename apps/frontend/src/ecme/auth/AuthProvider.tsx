import { useLogout } from "@repo/api/auth/auth.hooks";
import { toast, Notification } from "@repo/ui/kit";
import type { ReactNode } from "react";
import type { User, AuthResult } from "@/ecme/@types/auth";
import AuthContext from "./AuthContext";

const previewOnly = (): AuthResult =>
  Promise.resolve({
    status: "failed",
    message:
      "This form is a preview. Use Gym4Me sign-in to access the admin panel.",
  });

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
    <AuthContext.Provider
      value={{
        authenticated: true,
        user,
        signIn: previewOnly,
        signUp: previewOnly,
        signOut,
        oAuthSignIn: () => {
          void toast.push(
            <Notification title="OAuth is available only as a preview." />,
          );
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
