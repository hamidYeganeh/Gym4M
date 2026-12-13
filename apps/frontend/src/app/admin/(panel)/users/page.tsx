import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import UsersList from "@/modules/admin/users/UsersList";

export default async function UsersListPage() {
  await requireUserManagement();
  return <UsersList />;
}
