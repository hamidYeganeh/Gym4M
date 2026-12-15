import { useState } from "react";
import { useChallenge } from "@repo/api/auth/auth.hooks";
import type { Phone } from "@repo/api/auth/auth.dto";
import { useCountdown } from "@/hooks/useCountdown";
export function useOtpChallenge(
  role: "admin" | "business" | "account" = "business",
) {
  const challenge = useChallenge(role, "otp");
  const [id, setId] = useState("");
  const { seconds, restart } = useCountdown();
  function request(phone: Phone) {
    challenge.mutate(phone, {
      onSuccess: ({ challengeId }) => {
        setId(challengeId);
        restart(60);
      },
    });
  }
  function resend() {
    if (challenge.variables && !seconds && !challenge.isPending)
      request(challenge.variables);
  }
  return {
    id,
    request,
    resend,
    seconds,
    pending: challenge.isPending,
    error: challenge.error,
  };
}
