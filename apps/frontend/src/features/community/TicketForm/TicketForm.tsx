"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./TicketForm.types";
import { schema } from "./TicketForm.schema";
import { payload } from "./TicketForm.mappers";
export function TicketForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="ارسال درخواست"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        موضوع
        <select className={inputClass} {...register("kind")}>
          <option value="">انتخاب کنید</option>
          {props.options?.kind?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="block text-red-500">{errors.kind?.message}</span>
      </label>
      <label className="min-w-0">
        متن
        <textarea className={inputClass} {...register("body")} />
        <span className="block text-red-500">{errors.body?.message}</span>
      </label>
    </FormShell>
  );
}
