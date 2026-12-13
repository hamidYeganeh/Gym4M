import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import RoleRequests from "@/modules/admin/roles/RoleRequests";

export default async function RoleRequestsPage() {
  await requireUserManagement();
  return <RoleRequests />;
}
