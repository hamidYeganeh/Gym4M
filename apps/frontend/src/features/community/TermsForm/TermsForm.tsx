"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./TermsForm.types";
import { schema } from "./TermsForm.schema";
import { payload } from "./TermsForm.mappers";
export function TermsForm(props: FormProps & {initial?:Values}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ defaultValues:props.initial,resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ذخیره قرارداد"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        کمیسیون (۵۰۰ یعنی ۵٪)
        <Input
          className={inputClass}
          type="number"
          {...register("commission", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.commission?.message}</span>
      </label>
      <label className="min-w-0">
        مهلت لغو پیش از شروع (دقیقه)
        <Input
          className={inputClass}
          type="number"
          {...register("cutoff", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.cutoff?.message}</span>
      </label>
      <label className="min-w-0">
        متن
        <Input textArea className={inputClass} {...register("body")} />
        <span className="block text-red-500">{errors.body?.message}</span>
      </label>
    </FormShell>
  );
}
