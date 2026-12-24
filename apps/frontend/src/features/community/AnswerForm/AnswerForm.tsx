"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./AnswerForm.types";
import { schema } from "./AnswerForm.schema";
import { payload } from "./AnswerForm.mappers";
export function AnswerForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="پاسخ و بستن درخواست"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        متن
        <Input textArea className={inputClass} {...register("body")} />
        <span className="block text-red-500">{errors.body?.message}</span>
      </label>
    </FormShell>
  );
}
