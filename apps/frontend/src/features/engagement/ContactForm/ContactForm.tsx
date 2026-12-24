import Input from "@repo/ui/kit/Input";
import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass } from "../../community/FormShell";
import { schema, existing } from "./ContactForm.schema";
import { payload } from "./ContactForm.mappers";
import type { Props, Values } from "./ContactForm.types";
import { stages } from "../labels";
export function ContactForm({ club, busy, save, record }: Props) {
  const {
    register,
    control: selectControl,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(record ? existing : schema),
    defaultValues: record
      ? { stage: record.stage, due: record.due ?? "" }
      : { stage: "lead" },
  });
  return (
    <FormShell
      title="ذخیره پیگیری"
      busy={busy}
      submit={handleSubmit((v) => save(payload(v, club, record)))}
    >
      {!record && (
        <>
          <label>
            نام مخاطب
            <Input
              className={inputClass}
              maxLength={80}
              {...register("name")}
            />
          </label>
          <label>
            شماره موبایل
            <Input
              className={inputClass}
              dir="ltr"
              type="tel"
              placeholder="09123456789"
              {...register("phone")}
            />
          </label>
        </>
      )}
      <label>
        مرحله ارتباط
        <SelectController
          control={selectControl}
          name={"stage"}
          render={({ field }) => (
            <KitSelect
              className={inputClass}
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
            >
              {Object.entries(stages).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </KitSelect>
          )}
        />
      </label>
      <label>
        پیگیری بعدی (اختیاری)
        <Input type="date" className={inputClass} {...register("due")} />
      </label>
      <label className="sm:col-span-2">
        یادداشت مشترک با مدیریت
        <Input textArea
          maxLength={800}
          className={inputClass}
          {...register("note")}
        />
      </label>
      {Object.values(errors).map((e, i) => (
        <span className="text-red-500" key={i} role="alert">
          {e.message}
        </span>
      ))}
    </FormShell>
  );
}
