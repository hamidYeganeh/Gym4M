import { sessionCookieName, serverSession } from "@/lib/server-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminPanel from "@/ecme/admin-panel";

export default async function Page({
  params,
}: {
  params: Promise<{ ecme?: string[] }>;
}) {
  const token = (await cookies()).get(sessionCookieName("admin"))?.value;
  const session = await serverSession("admin", token);
  if (!session || session.requiresPasswordSetup)
    redirect("/admin/auth/sign-in");
  if (!(await params).ecme?.length) redirect("/admin/dashboards/ecommerce");

  return (
    <>
      <a
        href="/admin/users/roles"
        className="block text-right font-semibold px-6 py-2 text-primary"
      >
        Review role requests
      </a>
      <AdminPanel
        user={{
          userId: session.user.id,
          userName: [session.user.firstname, session.user.lastname].join(" "),
          email: session.user.phoneNumber,
          authority: session.user.roles,
        }}
      />
    </>
  );
}
