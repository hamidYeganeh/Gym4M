"use client";
import Drawer from "@repo/ui/kit/Drawer";
import { createContext, useContext, useState, useEffect, useId } from "react";
export const ServiceState = createContext<{
  failed: boolean;
  success: boolean;
} | null>(null);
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
  embedded = false,
}: {
  embedded?: boolean;
  title: string;
  children: ReactNode;
  submit: FormEventHandler<HTMLFormElement>;
  busy: boolean;
}) {
  const state = useContext(ServiceState);
  const [opened, open] = useState(false);
  const id = useId();
  const inline = !state || embedded;
  useEffect(() => {
    if (state?.success && !busy) open(false);
  }, [state?.success, busy]);
  const close = () => {
    if (!busy) open(false);
  };
  const action = (
    <Button
      form={id}
      disabled={busy}
      loading={busy}
      type="submit"
      variant="solid"
    >
      {title}
    </Button>
  );
  const form = (
    <form
      id={id}
      dir="rtl"
      onSubmit={submit}
      className="grid gap-5 items-start my-4"
    >
      {children}
      {inline && action}
    </form>
  );
  if (inline) return form;
  return (
    <>
      <Button type="button" disabled={busy} onClick={() => open(true)}>
        {title}
      </Button>
      <Drawer
        isOpen={opened}
        title={title}
        placement="right"
        width="min(540px,100vw)"
        onClose={close}
        onRequestClose={close}
        footer={
          <div className="flex gap-3 justify-end">
            <Button disabled={busy} onClick={close}>
              انصراف
            </Button>
            {action}
          </div>
        }
      >
        {state.failed && (
          <p role="alert" className="text-error">
            ثبت انجام نشد. اطلاعات را بررسی کنید.
          </p>
        )}
        {form}
      </Drawer>
    </>
  );
}
export const inputClass =
  "w-full mt-1 rounded-xl border border-gray-400/30 bg-white dark:bg-gray-800 px-3 py-2 text-sm min-h-11";
