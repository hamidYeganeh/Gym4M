import type { UseFormRegisterReturn, FieldErrors } from "react-hook-form";
import { AuthField } from "./AuthField";
import { messages as t } from "../messages";
type Props = {
  password: UseFormRegisterReturn;
  confirm: UseFormRegisterReturn;
  errors: FieldErrors<{ password: string; confirm: string }>;
};
export function PasswordFields({ password, confirm, errors }: Props) {
  return (
    <>
      <AuthField
        registration={password}
        label={t.newPassword}
        autoComplete="new-password"
        error={errors.password?.message}
      />
      <AuthField
        registration={confirm}
        label={t.confirm}
        autoComplete="new-password"
        error={errors.confirm?.message}
      />
    </>
  );
}
