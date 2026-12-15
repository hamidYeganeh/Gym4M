"use client";
import Link from "next/link";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import { useCountdown } from "@/hooks/useCountdown";
import { OtpForm } from "../forms/OtpForm/OtpForm";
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
      <OtpForm
        recovery
        role={role}
        challengeId={challengeId}
        seconds={seconds}
        resending={false}
        resend={() => window.location.replace(base + "forgot-password")}
      />
      <nav className="mt-6 flex flex-col gap-3 text-center font-semibold text-primary">
        <Link transitionTypes={["nav-back"]} href={base + "sign-in"}>
          {t["sign-in"]}
        </Link>
      </nav>
    </section>
  );
}
