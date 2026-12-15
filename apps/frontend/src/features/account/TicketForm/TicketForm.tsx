import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTicket } from "@repo/api/account/account.hooks";

import { schema } from "./TicketForm.schema";
import { payload } from "./TicketForm.mappers";
export function TicketForm({ id }: { id: string }) {
  const mutation = useTicket(id);
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((v) => mutation.mutate(payload(v)))}
    >
      <label>
        درخواست
        <select
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("kind")}
        >
          <option value="export">خروجی اطلاعات</option>
          <option value="correct">اصلاح اطلاعات</option>
          <option value="delete">حذف حساب</option>
        </select>
        {errors.kind && <small role="alert">{errors.kind?.message}</small>}
      </label>
      <label>
        توضیحات
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("details")}
        />
        {errors.details && (
          <small role="alert">{errors.details?.message}</small>
        )}
      </label>
      <button
        className="rounded-lg bg-primary text-black p-2 font-bold"
        disabled={mutation.isPending}
      >
        ثبت درخواست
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
