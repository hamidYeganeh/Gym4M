"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./OfferForm.types";
import { schema } from "./OfferForm.schema";
import { payload } from "./OfferForm.mappers";
export function OfferForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ساخت تخفیف"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        کد انگلیسی
        <Input className={inputClass} type="text" {...register("code")} />
        <span className="block text-red-500">{errors.code?.message}</span>
      </label>
      <label className="min-w-0">
        درصد تخفیف
        <Input
          className={inputClass}
          type="number"
          {...register("percent", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.percent?.message}</span>
      </label>
      <label className="min-w-0">
        اعتبار (روز)
        <Input
          className={inputClass}
          type="number"
          {...register("days", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.days?.message}</span>
      </label>
    </FormShell>
  );
}
