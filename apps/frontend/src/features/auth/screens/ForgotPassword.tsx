"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AuthRole, Phone } from "@repo/api/auth/auth.dto";
import { useChallenge } from "@repo/api/auth/auth.hooks";
import { AuthHeading } from "../components/AuthHeading";
import { PhoneForm } from "../forms/PhoneForm/PhoneForm";
import { messages as t } from "../messages";
export function ForgotPassword({ role }: { role: AuthRole }) {
  const router = useRouter();
  const challenge = useChallenge(role, "forgot-password");
  const base = "/" + role + "/auth/";
  function requestReset(phone: Phone) {
    challenge.mutate(phone, {
      onSuccess: ({ challengeId }) =>
        router.replace(
          base + "reset-password?challenge=" + encodeURIComponent(challengeId),
        ),
    });
  }
  return (
    <section>
      <AuthHeading role={role} title={t["forgot-password"]} />
      <PhoneForm
        onRequest={requestReset}
        pending={challenge.isPending}
        error={challenge.error}
      />
      <Link
        className="block mt-6 text-center font-semibold text-primary"
        transitionTypes={["nav-back"]}
        href={base + "sign-in"}
      >
        {t["sign-in"]}
      </Link>
    </section>
  );
}
