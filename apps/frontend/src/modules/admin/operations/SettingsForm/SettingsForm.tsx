import Input from "@repo/ui/kit/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { schema } from "./SettingsForm.schema";
import { payload } from "./SettingsForm.mappers";
import type { Values } from "./SettingsForm.types";
import Button from "@repo/ui/kit/Button";
export function SettingsForm({
  settings,
  save,
}: {
  settings: Values;
  save: (v: Values) => void;
}) {
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings,
  });
  return (
    <form
      onSubmit={handleSubmit((v) => save(payload(v)))}
      className="grid max-w-xl gap-6 mt-6"
    >
      <label className="grid gap-2">
        نام سامانه
        <Input
          className="block rounded-lg border p-2"
          required
          {...register("site_name")}
        />
      </label>
      <label className="grid gap-2">
        ایمیل پشتیبانی
        <Input
          className="block rounded-lg border p-2"
          type="email"
          {...register("support_email")}
        />
      </label>
      <Button type="submit" variant="solid">
        ذخیره
      </Button>
    </form>
  );
}
