import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useConfirm } from "@repo/api/account/account.hooks";

import { schema } from "./ChangeForm.schema";
import { payload } from "./ChangeForm.mappers";
export function ChangeForm({ id }: { id: string }) {
  const mutation = useConfirm();
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((v) =>
        mutation.mutate(payload(v, id), {
          onSuccess: () => window.location.replace("/account"),
        }),
      )}
    >
      <label>
        کد شماره فعلی
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("oldCode")}
        />
        {errors.oldCode && (
          <small role="alert">{errors.oldCode?.message}</small>
        )}
      </label>
      <label>
        کد شماره جدید
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("newCode")}
        />
        {errors.newCode && (
          <small role="alert">{errors.newCode?.message}</small>
        )}
      </label>
      <button
        className="rounded-lg bg-primary text-black p-2 font-bold"
        disabled={mutation.isPending}
      >
        تأیید تغییر و خروج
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
