import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApplyForRole } from "@repo/api/roles/roles.hooks";

import { schema } from "./RoleForm.schema";
import { payload } from "./RoleForm.mappers";
export function RoleForm({ phoneNumber }: { phoneNumber: string }) {
  const mutation = useApplyForRole();
  const {
    handleSubmit,
    register,
    control: selectControl,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((v) => mutation.mutate(payload(v, phoneNumber)))}
    >
      <label>
        نقش
        <SelectController
          control={selectControl}
          name={"role"}
          render={({ field }) => (
            <KitSelect
              className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
            >
              <option value="business">مالک</option>
              <option value="coach">مربی</option>
            </KitSelect>
          )}
        />
        {errors.role && <small role="alert">{errors.role?.message}</small>}
      </label>
      <label>
        نام متقاضی
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("name")}
        />
        {errors.name && <small role="alert">{errors.name?.message}</small>}
      </label>
      <label>
        توضیحات و سوابق
        <input
          className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
          {...register("description")}
        />
        {errors.description && (
          <small role="alert">{errors.description?.message}</small>
        )}
      </label>
      <button
        className="rounded-lg bg-primary text-black p-2 font-bold"
        disabled={mutation.isPending}
      >
        درخواست نقش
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
