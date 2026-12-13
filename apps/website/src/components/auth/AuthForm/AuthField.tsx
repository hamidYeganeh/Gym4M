import Input from "@repo/ui/kit/Input";
import PasswordInput from "@/ecme/components/shared/PasswordInput";
import type { HTMLAttributes } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
export function AuthField({
  registration,
  label,
  autoComplete,
  inputMode,
  error,
}: {
  registration: UseFormRegisterReturn;
  label: string;
  autoComplete: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  error?: string;
}) {
  const { name } = registration;
  const Control =
    name === "password" || name === "confirm" ? PasswordInput : Input;
  return (
    <div>
      <label className="block font-semibold mb-2" htmlFor={name}>
        {label}
      </label>
      <Control
        id={name}
        dir="ltr"
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-describedby={error ? name + "-error" : undefined}
        aria-invalid={!!error}
        invalid={!!error}
        {...registration}
      />
      {error && (
        <p id={name + "-error"} role="alert" className="text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
