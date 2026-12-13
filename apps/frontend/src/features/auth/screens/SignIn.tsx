import Link from "next/link";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import { SignInForm } from "../forms/SignInForm/SignInForm";
import { AuthHeading } from "../components/AuthHeading";
import { messages as t } from "../messages";
export function SignIn({
  role,
  complete,
}: {
  role: AuthRole;
  complete: boolean;
}) {
  return (
    <section>
      <AuthHeading role={role} title={t["sign-in"]} />
      {complete && <p role="status">{t.done}</p>}
      <SignInForm role={role} />
      <nav className="mt-6 flex flex-col gap-3 text-center font-semibold text-primary">
        <Link href={"/" + role + "/auth/forgot-password"}>
          {t["forgot-password"]}
        </Link>
        {role === "business" && <Link href="/business/auth/otp">{t.otp}</Link>}
      </nav>
    </section>
  );
}
