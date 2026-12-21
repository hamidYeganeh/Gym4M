import Services from "@/features/community/Services";
import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
export default async function Page() {
  await requireUserManagement();
  return <Services portal="admin" />;
}
