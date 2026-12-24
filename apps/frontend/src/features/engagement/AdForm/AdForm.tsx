import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass } from "../../community/FormShell";
import { schema } from "./AdForm.schema";
import { payload } from "./AdForm.mappers";
import type { Props, Values } from "./AdForm.types";
export function AdForm({ club, busy, save, clubName }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      title="ارسال برای بررسی"
      busy={busy}
      submit={handleSubmit((v) => save(payload(v, club)))}
    >
      <label className="sm:col-span-2">
        عنوان آگهی
        <Input maxLength={64} className={inputClass} {...register("title")} />
      </label>
      <label className="sm:col-span-2">
        متن آگهی
        <Input textArea
          maxLength={180}
          className={inputClass}
          {...register("copy")}
        />
      </label>
      <label>
        شروع نمایش
        <Input
          className={inputClass}
          type="datetime-local"
          {...register("starts")}
        />
      </label>
      <label>
        پایان نمایش
        <Input
          className={inputClass}
          type="datetime-local"
          {...register("ends")}
        />
      </label>
      <div className="sm:col-span-2 rounded-2xl bg-gray-950 p-5 text-white grid gap-2 break-words">
        <small className="text-lime-300">تبلیغ · {clubName}</small>
        <strong className="text-xl">{watch("title") || "عنوان آگهی"}</strong>
        <span>{watch("copy") || "پیش‌نمایش صفحه اصلی ورزشکار"}</span>
        <b className="text-lime-300">مشاهده سانس‌ها ←</b>
      </div>
      {Object.values(errors).map((e, i) => (
        <span className="text-red-500" key={i} role="alert">
          {e.message}
        </span>
      ))}
    </FormShell>
  );
}
