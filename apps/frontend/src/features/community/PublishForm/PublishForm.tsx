"use client";
import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./PublishForm.types";
import { schema } from "./PublishForm.schema";
import { payload } from "./PublishForm.mappers";
export function PublishForm(props: FormProps & { initial?: Values }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: props.initial,
  });
  return (
    <FormShell
      busy={props.busy}
      title={props.target ? "ذخیره تغییرات" : "انتشار اطلاعیه"}
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <label className="min-w-0">
        عنوان
        <Input className={inputClass} type="text" {...register("title")} />
        <span className="block text-red-500">{errors.title?.message}</span>
      </label>
      <label className="min-w-0">
        متن
        <Input textArea className={inputClass} {...register("body")} />
        <span className="block text-red-500">{errors.body?.message}</span>
      </label>
    </FormShell>
  );
}
