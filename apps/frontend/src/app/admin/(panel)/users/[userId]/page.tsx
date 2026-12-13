import { requireUserManagement } from "@/modules/admin/auth/requireAdminSession";
import UserDetails from "@/modules/admin/users/UserDetails";

export default async function UserDetailsPage({ params }: { params: Promise<{ userId: string }> }) {
  await requireUserManagement();
  return <UserDetails userId={(await params).userId} />;
}
