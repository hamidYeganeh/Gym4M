"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./PassForm.types";
import { schema } from "./PassForm.schema";
import { payload } from "./PassForm.mappers";
export function PassForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ثبت اشتراک"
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
        نام بسته
        <Input className={inputClass} type="text" {...register("label")} />
        <span className="block text-red-500">{errors.label?.message}</span>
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
      <label className="min-w-0">
        تعداد جلسه (۰ برای نامحدود)
        <Input
          className={inputClass}
          type="number"
          {...register("count", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.count?.message}</span>
      </label>
    </FormShell>
  );
}
