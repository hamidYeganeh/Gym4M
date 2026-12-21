"use client";
import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./AssignForm.types";
import { schema } from "./AssignForm.schema";
import { payload } from "./AssignForm.mappers";
export function AssignForm(props: FormProps) {
  const {
    register,
    control: selectControl,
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
        <SelectController
          control={selectControl}
          name={"id"}
          render={({ field }) => (
            <KitSelect
              className={inputClass}
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
            >
              <option value="">انتخاب کنید</option>
              {props.options?.id?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </KitSelect>
          )}
        />
        <span className="block text-red-500">{errors.id?.message}</span>
      </label>
      <label className="min-w-0">
        مربی
        <SelectController
          control={selectControl}
          name={"coach"}
          render={({ field }) => (
            <KitSelect
              className={inputClass}
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
            >
              <option value="">انتخاب کنید</option>
              {props.options?.coach?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </KitSelect>
          )}
        />
        <span className="block text-red-500">{errors.coach?.message}</span>
      </label>
    </FormShell>
  );
}
