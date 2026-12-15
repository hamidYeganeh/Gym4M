import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import UserForm from "@/modules/admin/users/UserForm/UserForm";
export default async function Page({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  await requireUserManagement();
  return <UserForm userId={(await params).userId} />;
}
