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
  const name = `gym4me_${role}_session`;
  const token = request.cookies.get(name)?.value;
  let state: "anonymous" | "setup" | "full" = "anonymous";

  if (token) {
    try {
      const backend = process.env.AUTH_BACKEND_ORIGIN;
      if (!backend) throw new Error("Missing auth origin");

      const result = await fetch(
        new URL(`/api/v1/${role}/auth/session`, backend),
        {
          headers: { Cookie: `${name}=${encodeURIComponent(token)}` },
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(5_000),
        },
      );

      if (result.ok) {
        const session = (await result.json()) as {
          requiresPasswordSetup?: boolean;
        };
        if (typeof session.requiresPasswordSetup !== "boolean") {
          throw new Error("Invalid auth response");
        }
        state =
          role === "admin" && session.requiresPasswordSetup
            ? "anonymous"
            : session.requiresPasswordSetup
              ? "setup"
              : "full";
      } else if (result.status !== 401) {
        throw new Error("Auth backend unavailable");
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
