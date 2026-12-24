import { cookies } from "next/headers";
import {
  sessionCookieName,
  serverSession,
} from "@/features/auth/server/session";
import BusinessDashboard from "@/modules/business/BusinessDashboard";
import BusinessApplication from "@/modules/business/BusinessApplication";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ apply?: string }>;
}) {
  const token = (await cookies()).get(sessionCookieName("business"))?.value;
  const session = await serverSession("business", token);
  if (!session) return <BusinessApplication />;
  if ((await searchParams).apply === "1")
    return (
      <BusinessDashboard>
        <BusinessApplication
          ownerName={[session.user.firstname, session.user.lastname]
            .join(" ")
            .trim()}
          phone={session.user.phoneNumber}
        />
      </BusinessDashboard>
    );
  return <BusinessDashboard />;
}
