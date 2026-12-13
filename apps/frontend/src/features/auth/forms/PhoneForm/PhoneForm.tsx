"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { messages as t } from "../../messages";
import { SubmitButton } from "../../components/SubmitButton";
import { AuthField } from "../../components/AuthField";

import { schema } from "./PhoneForm.schema";
import { toPayload } from "./PhoneForm.mappers";
import type { PhoneFormProps } from "./PhoneForm.types";
export function PhoneForm({ onRequest, pending, error }: PhoneFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit((values) => onRequest(toPayload(values)));
  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="space-y-5">
        <AuthField
          registration={register("phone")}
          label={t.phone}
          inputMode="tel"
          autoComplete="tel"
          error={errors.phone?.message}
        />
        <SubmitButton pending={pending} error={error} label={t.send} />
      </fieldset>
    </form>
  );
}
