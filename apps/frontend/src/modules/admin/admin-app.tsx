import type { ReactNode } from "react";

import type { User } from "@/@types/auth";

import PortalLayout from "@/features/portal/PortalLayout";
import Theme from "./components/template/Theme";

import { AuthProvider } from "./auth";
import "./locales";

export default function AdminApp({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  return (
    <Theme>
      <AuthProvider user={user}>
        <PortalLayout portal="admin" name={user.userName ?? ""}>
          {children}
        </PortalLayout>
      </AuthProvider>
    </Theme>
  );
}
