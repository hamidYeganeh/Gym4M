"use client";
import Link from "next/link";
import { useOtpChallenge } from "../hooks/useOtpChallenge";
import { PhoneForm } from "../forms/PhoneForm/PhoneForm";
import { OtpForm } from "../forms/OtpForm/OtpForm";
import { AuthHeading } from "../components/AuthHeading";
import { messages as t } from "../messages";
export default function OtpSignIn() {
  const { id, request, resend, seconds, pending, error } = useOtpChallenge();
  return (
    <section>
      <AuthHeading role="business" title={t.otp} />
      {id ? (
        <>
          <p className="mb-4">{t.sent}</p>
          <OtpForm
            key={id}
            challengeId={id}
            resending={pending}
            resend={resend}
            seconds={seconds}
          />
          {error && <p role="alert">{t.failed}</p>}
        </>
      ) : (
        <PhoneForm onRequest={request} pending={pending} error={error} />
      )}
      <Link
        className="block mt-6 text-center font-semibold text-primary"
        transitionTypes={["nav-back"]}
        href="/business/auth/sign-in"
      >
        {t["sign-in"]}
      </Link>
    </section>
  );
}
