import Drawer from "@repo/ui/kit/Drawer";
import { useState } from "react";
import Button from "@repo/ui/kit/Button";
import Input from "@repo/ui/kit/Input";
import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useResolve } from "@repo/api/account/account.hooks";

import { schema } from "./DecisionForm.schema";
import { payload } from "./DecisionForm.mappers";
export function DecisionForm({ id }: { id: string }) {
  const [opened, open] = useState(false);
  const close = () => {
    if (!mutation.isPending) open(false);
  };
  const mutation = useResolve();
  const {
    handleSubmit,
    register,
    control: selectControl,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  return (
    <>
      <Button size="sm" onClick={() => open(true)}>
        بررسی درخواست
      </Button>
      <Drawer
        isOpen={opened}
        onClose={close}
        onRequestClose={close}
        placement="right"
        width="min(480px,100vw)"
        title="ثبت نتیجه درخواست"
      >
        <form
          className="grid gap-3"
          onSubmit={handleSubmit((v) =>
            mutation.mutate({ id, body: payload(v) }),
          )}
        >
          <label>
            نتیجه
            <SelectController
              control={selectControl}
              name={"status"}
              render={({ field }) => (
                <KitSelect
                  className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
                  value={String(field.value ?? "")}
                  onBlur={field.onBlur}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  <option value="completed">رسیدگی انجام شد</option>
                  <option value="rejected">رد شد</option>
                </KitSelect>
              )}
            />
            {errors.status && (
              <small role="alert">{errors.status?.message}</small>
            )}
          </label>
          <label>
            پاسخ و موارد نگهداری اطلاعات
            <Input
              textArea
              className="block rounded-lg w-full border border-gray-500/40 p-2 bg-white dark:bg-gray-800"
              {...register("response")}
            />
            {errors.response && (
              <small role="alert">{errors.response?.message}</small>
            )}
          </label>
          <Button
            type="submit"
            variant="solid"
            loading={mutation.isPending}
            disabled={mutation.isPending}
          >
            ثبت نتیجه
          </Button>
          {mutation.isError && (
            <span role="alert">
              ثبت نشد. اطلاعات و درخواست‌های باز را بررسی کنید.
            </span>
          )}
          {mutation.isSuccess && <span role="status">ثبت شد.</span>}
        </form>
      </Drawer>
    </>
  );
}
