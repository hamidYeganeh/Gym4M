import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import ClubPages from "@/features/businesses/ClubPages";
export default async function Page({
  params,
}: {
  params: Promise<{ parts?: string[] }>;
}) {
  await requireUserManagement();
  return <ClubPages portal="admin" parts={(await params).parts} />;
}
