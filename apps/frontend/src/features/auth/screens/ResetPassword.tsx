"use client";
import Link from "next/link";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import { useCountdown } from "@/hooks/useCountdown";
import { ResetPasswordForm } from "../forms/ResetPasswordForm/ResetPasswordForm";
import { AuthHeading } from "../components/AuthHeading";
import { messages as t } from "../messages";
export function ResetPassword({
  role,
  challengeId,
}: {
  role: AuthRole;
  challengeId: string;
}) {
  const { seconds } = useCountdown(60);
  const base = "/" + role + "/auth/";
  return (
    <section>
      <AuthHeading role={role} title={t["reset-password"]} />
      <p className="mb-4">{t.sent}</p>
      <ResetPasswordForm role={role} challengeId={challengeId} />
      <nav className="mt-6 flex flex-col gap-3 text-center font-semibold text-primary">
        {seconds ? (
          <span>
            {t.resend} {seconds}
          </span>
        ) : (
          <Link href={base + "forgot-password"}>{t.resend}</Link>
        )}
        <Link transitionTypes={["nav-back"]} href={base + "sign-in"}>
          {t["sign-in"]}
        </Link>
      </nav>
    </section>
  );
}
