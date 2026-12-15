"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./AssignForm.types";
import { schema } from "./AssignForm.schema";
import { payload } from "./AssignForm.mappers";
export function AssignForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="تخصیص سانس"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        سانس
        <select className={inputClass} {...register("id")}>
          <option value="">انتخاب کنید</option>
          {props.options?.id?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="block text-red-500">{errors.id?.message}</span>
      </label>
      <label className="min-w-0">
        مربی
        <select className={inputClass} {...register("coach")}>
          <option value="">انتخاب کنید</option>
          {props.options?.coach?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="block text-red-500">{errors.coach?.message}</span>
      </label>
    </FormShell>
  );
}
