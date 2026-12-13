import type { ReactNode } from "react";
import AdminPanel from "@/modules/admin/admin-panel";
import { requireAdminSession } from "@/modules/admin/auth/requireAdminSession";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireAdminSession();
  return (
    <AdminPanel user={{
      userId: user.id,
      userName: [user.firstname, user.lastname].join(" "),
      email: user.phoneNumber,
      authority: user.roles,
    }}>
      {children}
    </AdminPanel>
  );
}
