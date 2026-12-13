import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminPanel from "@/ecme/admin-panel";

type AdminSession = {
  requiresPasswordSetup: boolean;
  user: {
    id: string;
    firstname: string;
    lastname: string;
    phoneNumber: string;
    roles: string[];
  };
};

export default async function Page({
  params,
}: {
  params: Promise<{ ecme?: string[] }>;
}) {
  const name = "gym4me_admin_session";
  const token = (await cookies()).get(name)?.value;
  if (!token) redirect("/admin/auth/sign-in");

  const origin = process.env.AUTH_BACKEND_ORIGIN;
  if (!origin) throw new Error("Missing admin auth backend origin");
  const response = await fetch(new URL("/api/v1/admin/auth/session", origin), {
    cache: "no-store",
    headers: { Cookie: name + "=" + encodeURIComponent(token) },
    redirect: "error",
    signal: AbortSignal.timeout(5_000),
  });
  if (response.status === 401) redirect("/admin/auth/sign-in");
  if (!response.ok) throw new Error("Admin session verification failed.");

  const session: AdminSession = await response.json();
  if (session.requiresPasswordSetup) redirect("/admin/auth/sign-in");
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
