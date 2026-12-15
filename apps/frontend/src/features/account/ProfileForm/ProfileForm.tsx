import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdate } from "@repo/api/account/account.hooks";
import type { Profile } from "@repo/api/account/account.dto";
import { schema } from "./ProfileForm.schema";
import { payload } from "./ProfileForm.mappers";
export function ProfileForm({ id, initial }: { id: string; initial: Profile }) {
  const mutation = useUpdate(id);
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstname: initial.firstname,
      lastname: initial.lastname,
      city: initial.city,
    },
  });
  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((v) => mutation.mutate(payload(v)))}
    >
      <label>
        نام
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("firstname")}
        />
        {errors.firstname && (
          <small role="alert">{errors.firstname?.message}</small>
        )}
      </label>
      <label>
        نام خانوادگی
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("lastname")}
        />
        {errors.lastname && (
          <small role="alert">{errors.lastname?.message}</small>
        )}
      </label>
      <label>
        شهر (اختیاری)
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("city")}
        />
        {errors.city && <small role="alert">{errors.city?.message}</small>}
      </label>
      <button
        className="rounded-lg bg-primary text-black p-2 font-bold"
        disabled={mutation.isPending}
      >
        ذخیره پروفایل
      </button>
      {mutation.isError && (
        <span role="alert">
          ثبت نشد. اطلاعات و درخواست‌های باز را بررسی کنید.
        </span>
      )}
      {mutation.isSuccess && <span role="status">ثبت شد.</span>}
    </form>
  );
}
