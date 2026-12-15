"use client";
import Button from "@repo/ui/kit/Button";
import type { Action } from "@repo/api/community/community.dto";
import type { ReactNode, FormEventHandler } from "react";
export type FormProps = {
  club?: string;
  target?: string;
  save: (body: Action) => void;
  busy: boolean;
  options?: Record<string, { value: string; label: string }[]>;
};
export function FormShell({
  title,
  children,
  submit,
  busy,
}: {
  title: string;
  children: ReactNode;
  submit: FormEventHandler<HTMLFormElement>;
  busy: boolean;
}) {
  return (
    <form
      onSubmit={submit}
      className="grid gap-4 sm:grid-cols-2 items-end my-4"
    >
      {children}
      <Button disabled={busy} type="submit" variant="solid">
        {title}
      </Button>
    </form>
  );
}
export const inputClass =
  "w-full mt-1 rounded-xl border border-gray-400/30 bg-white dark:bg-gray-800 px-3 py-2 text-sm min-h-11";
