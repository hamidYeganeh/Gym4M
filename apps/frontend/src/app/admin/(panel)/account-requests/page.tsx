import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import Requests from "@/modules/admin/account/Requests";
export default async function Page() {
  await requireUserManagement();
  return <Requests />;
}
