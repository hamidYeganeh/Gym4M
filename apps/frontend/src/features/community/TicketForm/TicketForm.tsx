"use client";
import Input from "@repo/ui/kit/Input";
import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./TicketForm.types";
import { schema } from "./TicketForm.schema";
import { payload } from "./TicketForm.mappers";
export function TicketForm(props: FormProps) {
  const {
    register,
    control: selectControl,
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
        <SelectController
          control={selectControl}
          name={"kind"}
          render={({ field }) => (
            <KitSelect
              className={inputClass}
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
            >
              <option value="">انتخاب کنید</option>
              {props.options?.kind?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </KitSelect>
          )}
        />
        <span className="block text-red-500">{errors.kind?.message}</span>
      </label>
      <label className="min-w-0">
        متن
        <Input textArea className={inputClass} {...register("body")} />
        <span className="block text-red-500">{errors.body?.message}</span>
      </label>
    </FormShell>
  );
}
