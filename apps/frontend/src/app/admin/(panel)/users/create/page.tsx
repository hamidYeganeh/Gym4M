import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import UserForm from "@/modules/admin/users/UserForm/UserForm";
export default async function Page() {
  await requireUserManagement();
  return <UserForm />;
}
