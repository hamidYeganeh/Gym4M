import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import Catalog from "@/modules/admin/catalog/Catalog";
export default async function Page() {
  await requireUserManagement();
  return <Catalog />;
}
