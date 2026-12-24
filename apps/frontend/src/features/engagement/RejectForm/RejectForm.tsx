import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormShell, inputClass } from "../../community/FormShell";
import { schema } from "./RejectForm.schema";
import { payload } from "./RejectForm.mappers";
import type { Props, Values } from "./RejectForm.types";
export function RejectForm({ club, busy, save, id }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <FormShell
      title="رد آگهی"
      busy={busy}
      submit={handleSubmit((v) => save(payload(v, club, id)))}
    >
      <label>
        دلیل رد آگهی
        <Input className={inputClass} maxLength={180} {...register("reason")} />
      </label>
      {Object.values(errors).map((e, i) => (
        <span className="text-red-500" key={i} role="alert">
          {e.message}
        </span>
      ))}
    </FormShell>
  );
}
