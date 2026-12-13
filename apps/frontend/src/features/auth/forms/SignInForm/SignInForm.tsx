"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messages as t } from "../../messages";
import { SubmitButton } from "../../components/SubmitButton";
import { AuthField } from "../../components/AuthField";

import { useAuthSubmission } from "../../hooks/useAuthSubmission";
import { schema } from "./SignInForm.schema";
import { toCommand } from "./SignInForm.mappers";
import type { SignInFormProps } from "./SignInForm.types";
export function SignInForm({ role }: SignInFormProps) {
  const admin = role === "admin";
  const { submit, pending, error } = useAuthSubmission(role);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema(admin)) });
  const onSubmit = handleSubmit((values) => submit(toCommand(values, admin)));
  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="space-y-5">
        <AuthField
          registration={register("identifier")}
          label={admin ? t.username : t.phone}
          inputMode={admin ? undefined : "tel"}
          autoComplete="username"
          error={errors.identifier?.message}
        />
        <AuthField
          registration={register("password")}
          label={t.password}
          autoComplete="current-password"
          error={errors.password?.message}
        />
        <SubmitButton pending={pending} error={error} label={t["sign-in"]} />
      </fieldset>
    </form>
  );
}
