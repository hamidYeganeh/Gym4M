"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messages as t } from "../../messages";
import { SubmitButton } from "../../components/SubmitButton";
import { AuthField } from "../../components/AuthField";
import { PasswordFields } from "../../components/PasswordFields";
import { useAuthSubmission } from "../../hooks/useAuthSubmission";
import { schema } from "./ResetPasswordForm.schema";
import { toCommand } from "./ResetPasswordForm.mappers";
import type { ResetPasswordFormProps } from "./ResetPasswordForm.types";
export function ResetPasswordForm({
  role,
  challengeId,
}: ResetPasswordFormProps) {
  const { submit, pending, error } = useAuthSubmission(role);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit((values) =>
    submit(toCommand(values, challengeId)),
  );
  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="space-y-5">
        <AuthField
          registration={register("code")}
          label={t.code}
          inputMode="numeric"
          autoComplete="one-time-code"
          error={errors.code?.message}
        />{" "}
        <PasswordFields
          password={register("password")}
          confirm={register("confirm")}
          errors={errors}
        />
        <SubmitButton
          pending={pending}
          error={error}
          label={t["reset-password"]}
        />
      </fieldset>
    </form>
  );
}
