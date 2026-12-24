"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./CoachForm.types";
import { schema } from "./CoachForm.schema";
import { payload } from "./CoachForm.mappers";
export function CoachForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="افزودن مربی"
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
    </FormShell>
  );
}
