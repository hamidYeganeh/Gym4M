"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messages as t } from "../../messages";
import { SubmitButton } from "../../components/SubmitButton";

import { PasswordFields } from "../../components/PasswordFields";
import { useAuthSubmission } from "../../hooks/useAuthSubmission";
import { schema } from "./SetPasswordForm.schema";
import { toCommand } from "./SetPasswordForm.mappers";

export function SetPasswordForm({ role }: { role: "admin" | "business" }) {
  const { submit, pending, error } = useAuthSubmission(role);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit((values) => submit(toCommand(values)));
  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="space-y-5">
        <PasswordFields
          password={register("password")}
          confirm={register("confirm")}
          errors={errors}
        />
        <SubmitButton
          pending={pending}
          error={error}
          label={t["set-password"]}
        />
      </fieldset>
    </form>
  );
}
