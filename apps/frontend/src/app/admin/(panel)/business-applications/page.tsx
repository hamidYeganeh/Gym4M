import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import Applications from "@/modules/admin/BusinessApplications";
export default async function Page() {
  await requireUserManagement();
  return <Applications />;
}
