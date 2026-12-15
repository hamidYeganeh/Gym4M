"use client";
import { useSession } from "@repo/api/auth/auth.hooks";
import PortalLayout from "@/features/portal/PortalLayout";
import BusinessOverview from "./BusinessOverview";
export default function BusinessDashboard({
  children,
}: {
  children?: React.ReactNode;
}) {
  const user = useSession("business").data?.user;
  const name = [user?.firstname, user?.lastname].join(" ").trim();
  return (
    <PortalLayout portal="business" name={name}>
      {children ?? <BusinessOverview name={name} user={user?.id ?? ""} />}
    </PortalLayout>
  );
}
