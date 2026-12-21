"use client";
import {
  Children,
  isValidElement,
  useId,
  type ReactNode,
  type ComponentProps,
} from "react";
import Select from "@repo/ui/kit/Select";
type Choice = { value: string; label: string; isDisabled: boolean };
type Props = Pick<
  ComponentProps<"select">,
  | "hidden"
  | "value"
  | "disabled"
  | "multiple"
  | "aria-label"
  | "className"
  | "children"
  | "id"
  | "required"
  | "name"
> & {
  onChange: (event: {
    target: { value: string; selectedOptions: Choice[] };
  }) => void;
  onBlur?: () => void;
};
function labelOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((x) =>
      isValidElement<{ children: ReactNode }>(x)
        ? labelOf(x.props.children)
        : String(x),
    )
    .join("");
}
export default function KitSelect({
  children,
  value,
  multiple = false,
  onChange,
  className = "",
  ...props
}: Props) {
  const id = useId();
  if (props.hidden) return null;
  const opts = Children.toArray(children).flatMap((x) => {
    if (!isValidElement<ComponentProps<"option">>(x)) return [];
    const label = labelOf(x.props.children);
    return [
      {
        value: String(x.props.value ?? label),
        label,
        isDisabled: !!x.props.disabled,
      },
    ];
  });
  const selected = opts.filter((x) =>
    Array.isArray(value)
      ? value.includes(x.value)
      : x.value === String(value ?? ""),
  );
  return (
    <Select<Choice, boolean>
      instanceId={id}
      inputId={props.id ?? id}
      aria-label={props["aria-label"]}
      isRtl
      isMulti={multiple}
      isDisabled={props.disabled}
      required={props.required}
      name={props.name}
      onBlur={props.onBlur}
      className={
        "min-w-32 " +
        className
          .split(" ")
          .filter((c) => /^(w-|max-w-|flex-1|grow|col-span-)/.test(c))
          .join(" ")
      }
      menuPlacement="auto"
      menuPosition="fixed"
      menuPortalTarget={
        typeof document === "undefined" ? undefined : document.body
      }
      styles={{
        menuPortal: (base) => ({ ...base, zIndex: 10000, direction: "rtl" }),
      }}
      placeholder="انتخاب کنید"
      noOptionsMessage={() => "موردی پیدا نشد"}
      options={opts}
      value={multiple ? selected : (selected[0] ?? null)}
      onChange={(v) => {
        const list: Choice[] = !v ? [] : "value" in v ? [v] : [...v];
        onChange({
          target: { value: list[0]?.value ?? "", selectedOptions: list },
        });
      }}
    />
  );
}
