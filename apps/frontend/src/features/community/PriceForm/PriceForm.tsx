"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./PriceForm.types";
import { schema } from "./PriceForm.schema";
import { payload } from "./PriceForm.mappers";
export function PriceForm(props: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      busy={props.busy}
      title="اعمال نرخ"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        از ساعت
        <Input
          className={inputClass}
          type="number"
          {...register("start", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.start?.message}</span>
      </label>
      <label className="min-w-0">
        تا ساعت (غیرشامل)
        <Input
          className={inputClass}
          type="number"
          {...register("end", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.end?.message}</span>
      </label>
      <label className="min-w-0">
        قیمت به تومان
        <Input
          className={inputClass}
          type="number"
          {...register("price", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.price?.message}</span>
      </label>
    </FormShell>
  );
}
