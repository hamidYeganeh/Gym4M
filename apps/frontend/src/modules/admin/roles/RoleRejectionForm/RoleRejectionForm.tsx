"use client";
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
  const {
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
      <label htmlFor="reason">دلیل رد درخواست برای متقاضی پیامک می‌شود</label>
      <textarea
        className="border rounded-xl w-full p-3"
        id="reason"
        maxLength={500}
        aria-invalid={!!errors.reason}
        aria-describedby="reason-error"
        {...register("reason")}
      />
      <p role="alert" id="reason-error">
        {errors.reason?.message}
      </p>
      <Button disabled={saving} type="submit" variant="solid">
        تأیید رد درخواست
      </Button>
    </form>
  );
}
