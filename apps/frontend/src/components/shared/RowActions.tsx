"use client";
import { useId, useState, type ReactNode } from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react";
import Button from "@repo/ui/kit/Button";
import { TbDotsVertical } from "@repo/icons";

export default function RowActions({
  label,
  disabled,
  loading,
  children,
}: {
  label: string;
  disabled: boolean;
  loading: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, isPositioned } = useFloating({
    open,
    strategy: "fixed",
    placement: "bottom-end",
    middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });
  return (
    <>
      <Button
        ref={refs.setReference}
        type="button"
        size="sm"
        variant="plain"
        loading={loading}
        disabled={disabled}
        aria-label={label}
        aria-expanded={open}
        popoverTarget={id}
        icon={<TbDotsVertical />}
      />
      <div
        popover="auto"
        dir="rtl"
        id={id}
        onToggle={(event) => {
          const visible = event.currentTarget.matches(":popover-open");
          setOpen(visible);
          refs.setFloating(visible ? event.currentTarget : null);
        }}
        style={{
          ...floatingStyles,
          right: "auto",
          bottom: "auto",
          visibility: open && isPositioned ? "visible" : "hidden",
          margin: 0,
        }}
        className="resource-menu rounded-xl p-2 w-36 bg-white dark:bg-gray-800"
        onClick={(event) => event.currentTarget.hidePopover()}
      >
        {children}
      </div>
    </>
  );
}
