"use client";
import Input from "@repo/ui/kit/Input";
import Select from "@repo/ui/kit/Select";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass, type FormProps } from "../FormShell";
import type { Values } from "./CampaignForm.types";
import { schema } from "./CampaignForm.schema";
import { payload } from "./CampaignForm.mappers";
export function CampaignForm(props: FormProps) {
  const {
    control,
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: { percent: 10, days: 30 },
    resolver: zodResolver(schema),
  });
  const [percent, days, code] = watch(["percent", "days", "code"]);
  return (
    <FormShell embedded
      busy={props.busy}
      title="ثبت کمپین"
      submit={handleSubmit((values) =>
        props.save(payload(values, props.club, props.target)),
      )}
    >
      <div className="col-span-full">
        <p className="mb-2">دامنه تخفیف</p>
        <Controller
          control={control}
          name="club"
          render={({ field }) => (
            <Select
              instanceId="campaign-club"
              isClearable
              isSearchable
              options={props.options?.clubs ?? []}
              placeholder="تمام باشگاه‌ها"
              value={
                props.options?.clubs?.find((x) => x.value === field.value) ??
                null
              }
              onChange={(v) => field.onChange(v?.value ?? "")}
            />
          )}
        />
      </div>
      <label className="min-w-0">
        کد انگلیسی
        <Input className={inputClass} type="text" {...register("code")} />
        <span className="block text-red-500">{errors.code?.message}</span>
      </label>
      <label className="min-w-0">
        درصد تخفیف
        <Input
          className={inputClass}
          type="number"
          {...register("percent", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.percent?.message}</span>
      </label>
      <label className="min-w-0">
        اعتبار (روز)
        <Input
          className={inputClass}
          type="number"
          {...register("days", { valueAsNumber: true })}
        />
        <span className="block text-red-500">{errors.days?.message}</span>
      </label>
      <div className="col-span-full rounded-xl bg-gray-400/10 p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="text-primary font-bold"
            onClick={() =>
              setValue(
                "code",
                "GYM-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
                { shouldValidate: true },
              )
            }
          >
            ساخت کد تصادفی
          </button>
          {[10, 15, 20, 25, 50].map((n) => (
            <button
              type="button"
              key={n}
              className="rounded-lg border px-3 py-1 aria-pressed:bg-primary/15"
              aria-pressed={percent === n}
              onClick={() => setValue("percent", n, { shouldValidate: true })}
            >
              {n}٪
            </button>
          ))}
        </div>
        <strong className="block">{code || "پیش‌نمایش کمپین"}</strong>
        {percent > 0 && percent < 100 && (
          <p>
            پرداخت برای رزرو ۱۰۰٬۰۰۰ تومانی •{" "}
            {((100 - percent) * 1000).toLocaleString("fa-IR")} تومان
          </p>
        )}
        {days > 0 && days <= 730 && (
          <p>
            اعتبار تا{" "}
            {new Date(Date.now() + days * 86400000).toLocaleDateString("fa-IR")}
          </p>
        )}
      </div>
    </FormShell>
  );
}
