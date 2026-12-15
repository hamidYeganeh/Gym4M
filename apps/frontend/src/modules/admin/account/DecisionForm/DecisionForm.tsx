import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useResolve } from "@repo/api/account/account.hooks";

import { schema } from "./DecisionForm.schema";
import { payload } from "./DecisionForm.mappers";
export function DecisionForm({ id }: { id: string }) {
  const mutation = useResolve();
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((v) => mutation.mutate({ id, body: payload(v) }))}
    >
      <label>
        نتیجه
        <select
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("status")}
        >
          <option value="completed">رسیدگی انجام شد</option>
          <option value="rejected">رد شد</option>
        </select>
        {errors.status && <small role="alert">{errors.status?.message}</small>}
      </label>
      <label>
        پاسخ و موارد نگهداری اطلاعات
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("response")}
        />
        {errors.response && (
          <small role="alert">{errors.response?.message}</small>
        )}
      </label>
      <button
        className="rounded-lg bg-primary text-black p-2 font-bold"
        disabled={mutation.isPending}
      >
        ثبت نتیجه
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
