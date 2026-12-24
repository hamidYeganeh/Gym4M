"use client";
import { useSession } from "@repo/api/auth/auth.hooks";
import { useParentOptions } from "@repo/api/resources/resources.hooks";
import Select from "@repo/ui/kit/Select";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roleRejectionSchema } from "./RoleRejectionForm.schema";
import { toRejectionPayload } from "./RoleRejectionForm.mappers";
import type {
  RoleRejectionFormProps,
  RoleRejectionValues,
} from "./RoleRejectionForm.types";
export function RoleRejectionForm({
  saving,
  onSubmit,
}: RoleRejectionFormProps) {
  const user = useSession("admin").data?.user.id ?? "";
  const reasons = useParentOptions(
    "admin",
    user,
    "operations/rejection-reasons",
  );
  const options =
    reasons.data?.map((r) => ({ label: r.name, value: r.id })) ?? [];
  const {
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleRejectionValues>({
    resolver: zodResolver(roleRejectionSchema),
    defaultValues: { reason: "" },
  });
  return (
    <form
      className="space-y-3"
      onSubmit={handleSubmit((values) => onSubmit(toRejectionPayload(values)))}
    >
      <label className="grid gap-2">
        دلیل پیشنهادی
        <Select<{ label: string; value: string }, false>
          isLoading={reasons.isPending}
          options={options}
          placeholder="انتخاب از دلایل رد"
          onChange={(v) => {
            if (v) setValue("reason", v.label, { shouldValidate: true });
          }}
        />
      </label>
      {reasons.isError && (
        <p className="text-error">دریافت دلایل ممکن نشد. دلیل را بنویسید.</p>
      )}
      <label htmlFor="reason">متن قابل مشاهده برای متقاضی</label>
      <Input
        textArea
        rows={4}
        id="reason"
        maxLength={500}
        aria-invalid={!!errors.reason}
        aria-describedby="reason-error"
        {...register("reason")}
      />
      <p role="alert" id="reason-error">
        {errors.reason?.message}
      </p>
      <Button
        className="w-full !bg-error !text-white"
        loading={saving}
        disabled={saving}
        type="submit"
        variant="solid"
      >
        تأیید رد درخواست
      </Button>
    </form>
  );
}
