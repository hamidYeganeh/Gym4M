"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./CampaignForm.types";
import { schema } from "./CampaignForm.schema";
import { payload } from "./CampaignForm.mappers";
export function CampaignForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="کمپین سراسری"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        کد انگلیسی
        <input className={inputClass} type="text" {...register("code")} />
        <span className="block text-red-500">{errors.code?.message}</span>
      </label>
      <label className="min-w-0">
        درصد تخفیف
        <input
          className={inputClass}
          type="number"
          {...register("percent", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.percent?.message}</span>
      </label>
      <label className="min-w-0">
        اعتبار (روز)
        <input
          className={inputClass}
          type="number"
          {...register("days", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.days?.message}</span>
      </label>
    </FormShell>
  );
}
