import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import UsersList from "@/modules/admin/users/UsersList";
export default async function Trash() {
  await requireUserManagement();
  return <UsersList trash />;
}
