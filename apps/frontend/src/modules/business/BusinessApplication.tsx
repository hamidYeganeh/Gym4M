"use client";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import { useApplication } from "@repo/api/business-applications/business-applications.hooks";
import { ApiError } from "@repo/api/http";
const name = z
  .string()
  .trim()
  .min(2, "حداقل دو نویسه وارد کنید")
  .max(120, "حداکثر ۱۲۰ نویسه");
const schema = z.object({
  ownerName: name,
  businessName: name,
  city: name,
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+98|0)?9[0-9]{9}$/, "شماره موبایل معتبر وارد کنید"),
  description: z.string().trim().max(2000, "حداکثر ۲۰۰۰ نویسه"),
});
export default function BusinessApplication({
  ownerName = "",
  phone = "",
}: {
  ownerName?: string;
  phone?: string;
}) {
  const mutation = useApplication();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ownerName,
      phone,
      businessName: "",
      city: "",
      description: "",
    },
  });
  const fields = [
    ["ownerName", "نام و نام خانوادگی مالک"],
    ["businessName", "نام کسب‌وکار"],
    ["phone", "شماره موبایل"],
    ["city", "شهر"],
  ] as const;
  return (
    <main dir="rtl" className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <header className="flex items-center justify-between gap-3 mb-8">
        <Link className="flex items-center gap-2 font-bold" href="/">
          <Image src="/gym4me.png" width={44} height={44} alt="" />
          Gym4Me
        </Link>
        <Link
          href={phone ? "/business" : "/business/auth/sign-in"}
          className="font-semibold"
        >
          {phone ? "بازگشت به پنل" : "ورود به پنل کسب‌وکار"}
        </Link>
      </header>
      <section className="rounded-3xl border border-gray-400/20 bg-white dark:bg-gray-900 p-5 sm:p-8 space-y-5">
        {mutation.isSuccess ? (
          <div role="status" className="space-y-4">
            <h2>درخواست شما ثبت شد</h2>
            <p>درخواست برای بررسی به مدیریت جیم‌فورمی ارسال شد.</p>
            <Link href={phone ? "/business" : "/"}>بازگشت</Link>
          </div>
        ) : (
          <>
            <h2>درخواست همکاری با جیم‌فورمی</h2>
            <p className="text-sm leading-7">
              اطلاعات کسب‌وکار و راه ارتباطی مالک را وارد کنید تا مدیریت درخواست
              شما را بررسی کند.
            </p>
            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="grid gap-5 sm:grid-cols-2"
            >
              {fields.map(([key, label]) => (
                <label key={key} className="grid gap-2">
                  <span>{label}</span>
                  <Input
                    {...register(key, {
                      setValueAs: (value) =>
                        key === "phone"
                          ? value.replace(/[۰-۹٠-٩]/g, (d: string) =>
                              String(d.charCodeAt(0) & 15),
                            )
                          : value,
                    })}
                    dir={key === "phone" ? "ltr" : "rtl"}
                    type={key === "phone" ? "tel" : "text"}
                    aria-invalid={!!errors[key]}
                    maxLength={120}
                    required
                  />
                  {errors[key] && (
                    <small role="alert" className="text-red-500">
                      {errors[key]?.message}
                    </small>
                  )}
                </label>
              ))}
              <label className="grid gap-2 sm:col-span-2">
                معرفی کسب‌وکار و توضیحات (اختیاری)
                <Input
                  textArea
                  rows={4}
                  maxLength={2000}
                  {...register("description")}
                />
              </label>
              {mutation.isError && (
                <p role="alert" className="sm:col-span-2 text-red-500">
                  {mutation.error instanceof ApiError &&
                  mutation.error.status === 429
                    ? "تعداد درخواست‌ها زیاد است. بعداً دوباره تلاش کنید."
                    : "ارسال درخواست انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید."}
                </p>
              )}
              <Button
                type="submit"
                variant="solid"
                loading={mutation.isPending}
                disabled={mutation.isPending}
                className="sm:col-span-2"
              >
                ارسال درخواست به مدیریت
              </Button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
