import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import Ledger from "@/features/businesses/Ledger";
export default async function Page() {
  await requireUserManagement();
  return <Ledger portal="admin" />;
}
