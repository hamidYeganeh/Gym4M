"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./CreditForm.types";
import { schema } from "./CreditForm.schema";
import { payload } from "./CreditForm.mappers";
export function CreditForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ثبت اعتبار"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        شماره همراه
        <Input
          className={inputClass}
          type="tel"
          {...register("phone", {
            setValueAs: (v) =>
              String(v).replace(/[۰-۹٠-٩]/g, (d) =>
                String(d.charCodeAt(0) & 15),
              ),
          })}
        />
        <span className="block text-red-500">{errors.phone?.message}</span>
      </label>
      <label className="min-w-0">
        اعتبار به تومان
        <Input
          className={inputClass}
          type="number"
          {...register("amount", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.amount?.message}</span>
      </label>
      <label className="min-w-0">
        مرجع یکتای سند
        <Input className={inputClass} type="text" {...register("receipt")} />
        <span className="block text-red-500">{errors.receipt?.message}</span>
      </label>
    </FormShell>
  );
}
