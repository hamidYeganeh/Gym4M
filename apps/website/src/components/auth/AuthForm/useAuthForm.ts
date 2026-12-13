import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCountdown } from "@/hooks/useCountdown";
import { useAuthenticate, useChallenge } from "@repo/api/auth/auth.hooks";
import { ApiError } from "@repo/api/http";
import { messages } from "../messages";
import { createAuthSchema } from "./AuthForm.schema";
import { toAuthRequest, toChallengePayload } from "./AuthForm.mappers";
import type {
  AuthError,
  AuthFormProps,
  AuthFormValues,
} from "./AuthForm.types";
function authError(error: unknown): AuthError {
  if (!(error instanceof ApiError)) return "failed";
  if (error.status === 429) return "limit";
  return [400, 401].includes(error.status) ? "invalid" : "failed";
}
export function useAuthForm({ role, screen, resetId }: AuthFormProps) {
  const [fa, setFa] = useState(false);
  const t = fa ? messages.fa : messages.en;
  const base = "/" + role + "/auth/";
  const login = screen === "sign-in",
    otp = screen === "otp",
    reset = screen === "reset-password",
    setup = screen === "set-password";
  const admin = login && role === "admin";
  const [id, setId] = useState(resetId ?? "");
  const { seconds, restart } = useCountdown(resetId ? 60 : 0);
  const challenge = useChallenge(role, otp ? "otp" : "forgot-password");
  const authenticate = useAuthenticate(role);
  const sending = challenge.isPending;
  const [error, setError] = useState<AuthError | null>(null);
  const verify = (otp || reset) && !!id;
  const askPhone = !verify && !setup;
  const create = setup || (reset && verify);
  const schema = createAuthSchema(t, {
    askPhone,
    admin,
    verify,
    login,
    create,
  });
  const {
    register,
    handleSubmit,
    clearErrors,
    getValues,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: "", password: "", code: "", confirm: "" },
  });
  async function send(phone: string) {
    setError(null);
    try {
      const { challengeId } = await challenge.mutateAsync(
        toChallengePayload(phone),
      );
      if (!challengeId) throw Error();
      if (!otp) {
        window.location.replace(
          base + "reset-password?challenge=" + encodeURIComponent(challengeId),
        );
        return;
      }
      resetField("code");
      setId(challengeId);
      restart(60);
    } catch (error) {
      setError(authError(error));
    }
  }
  const submit = handleSubmit(async (v) => {
    if (askPhone && !login) return send(v.phone);
    setError(null);
    const command = toAuthRequest({ role, screen }, v, id);
    try {
      const session = await authenticate.mutateAsync(command);
      if (reset) return window.location.replace(base + "sign-in?reset=1");
      if (!session) throw Error();
      window.location.replace(
        session.requiresPasswordSetup ? base + "set-password" : "/" + role,
      );
    } catch (error) {
      if (setup && error instanceof ApiError && error.status === 401)
        return window.location.replace(base + "sign-in");
      setError(authError(error));
    }
  });

  function toggleLanguage() {
    clearErrors();
    setFa((current) => !current);
  }
  function resend() {
    clearErrors();
    return send(getValues("phone"));
  }
  return {
    fa,
    t,
    base,
    login,
    otp,
    reset,
    setup,
    admin,
    verify,
    askPhone,
    create,
    seconds,
    error,
    isSubmitting,
    sending,
    submit,
    register,
    errors,
    toggleLanguage,
    resend,
  };
}
