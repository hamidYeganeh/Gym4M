import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { sessionCookieName, serverSession } from "@/features/auth/server/session";

export const requireAdminSession = cache(async () => {
  const token = (await cookies()).get(sessionCookieName("admin"))?.value;
  const session = await serverSession("admin", token);
  if (!session || session.requiresPasswordSetup) redirect("/admin/auth/sign-in");
  if (!session.user.roles.some(role => role === "admin" || role === "user")) notFound();
  return session.user;
});

export async function requireUserManagement() {
  const user = await requireAdminSession();
  if (!user.roles.includes("admin")) notFound();
}
