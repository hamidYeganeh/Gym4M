"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messages as t } from "../../messages";
import { SubmitButton } from "../../components/SubmitButton";
import { Controller } from "react-hook-form";
import CodeInput from "../../components/CodeInput";

import { useAuthSubmission } from "../../hooks/useAuthSubmission";
import { schema } from "./OtpForm.schema";
import { toCommand } from "./OtpForm.mappers";
import type { OtpFormProps } from "./OtpForm.types";
export function OtpForm({
  role = "business",
  recovery,
  challengeId,
  resending,
  resend,
  seconds,
}: OtpFormProps) {
  const { submit, pending, error } = useAuthSubmission(role);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit((values) =>
    submit(toCommand(values, challengeId, recovery)),
  );
  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending || resending} className="space-y-5">
        <Controller
          control={control}
          name="code"
          defaultValue=""
          render={({ field }) => (
            <CodeInput {...field} error={errors.code?.message} />
          )}
        />
        <SubmitButton pending={pending} error={error} label={t.verify} />
        <button
          className="block mx-auto text-primary font-semibold"
          type="button"
          disabled={seconds > 0}
          onClick={resend}
        >
          {t.resend} {seconds || ""}
        </button>
      </fieldset>
    </form>
  );
}
