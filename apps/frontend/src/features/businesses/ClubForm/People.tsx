import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import Select from "@repo/ui/kit/Select";
import { useUsers } from "@repo/api/users/users.hooks";
import type { Detail } from "@repo/api/businesses/businesses.dto";
import type { Fields } from "./ClubForm.types";
export default function People({ club }: { club?: Detail }) {
  const [term, setTerm] = useState("");
  const { data } = useUsers({
    search: term,
    role: "business",
    page: 1,
    pageSize: 50,
    status: "active",
  });
  const [names, remember] = useState<Record<string, string>>({});
  const { control, setValue } = useFormContext<Fields>();
  const options =
    data?.items.map((u) => ({
      value: u.id,
      label: u.firstname + " " + u.lastname + " • " + u.phoneNumber,
    })) ?? [];
  const selected = (id: string) => ({
    value: id,
    label:
      names[id] ??
      club?.members.find((m) => m.id === id)?.name ??
      options.find((m) => m.value === id)?.label ??
      id,
  });
  return (
    <>
      <label>مالک باشگاه</label>
      <Controller
        name="owner"
        control={control}
        render={({ field }) => (
          <Select
            instanceId="club-owner"
            placeholder="جستجوی نام یا شماره مالک"
            value={field.value ? selected(field.value) : null}
            onInputChange={setTerm}
            options={options}
            onChange={(v) => {
              if (v) {
                remember({ ...names, [v.value]: v.label });
                if (field.value !== v.value) setValue("branchIds", []);
                field.onChange(v.value);
              }
            }}
          />
        )}
      />
      <label>مدیران</label>
      <Controller
        name="managers"
        control={control}
        render={({ field }) => (
          <Select<{ label: string; value: string }, true>
            instanceId="club-managers"
            isMulti
            placeholder="انتخاب مدیران"
            value={field.value.map(selected)}
            onInputChange={setTerm}
            options={options}
            onChange={(items) => {
              remember({
                ...names,
                ...Object.fromEntries(items.map((i) => [i.value, i.label])),
              });
              field.onChange(items.map((i) => i.value));
            }}
          />
        )}
      />
      <p role="note" className="text-xs leading-6 rounded-xl bg-sky-500/10 p-3">
        فقط حساب‌های فعال دارای نقش کسب‌وکار قابل انتخاب هستند. برای فعال‌سازی
        این نقش، درخواست کاربر را در بخش درخواست‌های نقش بررسی کنید.
      </p>
    </>
  );
}
