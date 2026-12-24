"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./CloseForm.types";
import { schema } from "./CloseForm.schema";
import { payload } from "./CloseForm.mappers";
export function CloseForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ثبت تعطیلی"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        روز تعطیلی
        <Input className={inputClass} type="date" {...register("day")} />
        <span className="block text-red-500">{errors.day?.message}</span>
      </label>
    </FormShell>
  );
}
