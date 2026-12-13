import {
  sessionCookieName,
  serverSession,
} from "@/features/auth/server/session";
import { NextResponse, type NextRequest } from "next/server";

const noStore = { "Cache-Control": "no-store" };

export async function proxy(request: NextRequest) {
  const role = request.nextUrl.pathname.split("/")[1];
  if (role !== "admin" && role !== "business") return NextResponse.next();

  const home = `/${role}`;
  const signIn = `${home}/auth/sign-in`;
  const setPassword = `${home}/auth/set-password`;
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const alias = path.slice(home.length + 1);
  if (["forgot-password", "reset-password", "set-password"].includes(alias))
    return NextResponse.redirect(new URL(home + "/auth/" + alias, request.url));
  const isPublicAuth =
    path === home + "/auth/reset-password" ||
    (role === "business" && path === home + "/auth/otp") ||
    path === signIn ||
    path === `${home}/auth/forgot-password`;
  const name = sessionCookieName(role);
  const token = request.cookies.get(name)?.value;
  let state: "anonymous" | "setup" | "full" = "anonymous";

  if (token) {
    try {
      const session = await serverSession(role, token);
      if (session) {
        state =
          role === "admin" && session.requiresPasswordSetup
            ? "anonymous"
            : session.requiresPasswordSetup
              ? "setup"
              : "full";
      }
    } catch {
      return new NextResponse(null, { status: 503, headers: noStore });
    }
  }

  const destination =
    state === "anonymous" && !isPublicAuth
      ? signIn
      : state === "setup" && path !== setPassword
        ? setPassword
        : state === "full" && (isPublicAuth || path === setPassword)
          ? home
          : undefined;

  return destination
    ? NextResponse.redirect(new URL(destination, request.url), {
        headers: noStore,
      })
    : NextResponse.next({ headers: noStore });
}

export const config = {
  matcher: ["/admin/:path*", "/business/:path*"],
};
