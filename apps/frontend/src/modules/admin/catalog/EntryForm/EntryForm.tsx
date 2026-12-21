import KitSelect from "@/components/shared/KitSelect";
import { Controller as SelectController } from "react-hook-form";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Entry } from "@repo/api/catalog/catalog.dto";
import { useSaveEntry, useHistory } from "@repo/api/catalog/catalog.hooks";
import { categories, fields, control, parent, multiple } from "../config";
import { schema } from "./EntryForm.schema";
import type { Values } from "./EntryForm.types";
import { initial, payload } from "./EntryForm.mappers";
export default function EntryForm({
  kind,
  row,
  items,
  close,
}: {
  kind: string;
  row?: Entry;
  items: Entry[];
  close: () => void;
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: initial(kind, row),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;
  const save = useSaveEntry();
  const history = useHistory(row?.id ?? "");
  const children = items.filter(
    (x) => row && x.parents.includes(row.id) && x.active,
  );
  const parents = items.filter(
    (x) => x.kind === parent[kind] && (x.active || row?.parents.includes(x.id)),
  );
  return (
    <form
      className="grid gap-4 rounded-2xl border border-gray-400/30 p-5"
      onSubmit={handleSubmit((values) =>
        save.mutate(
          { id: row?.id, body: payload(values, row?.version) },
          { onSuccess: close },
        ),
      )}
    >
      <h4>
        {row ? "ویرایش" : "افزودن"} {categories[kind]}
      </h4>
      <label>
        عنوان
        <input className={control} maxLength={100} {...register("title")} />
      </label>
      {parent[kind] && (
        <Controller
          control={form.control}
          name="parents"
          render={({ field }) => (
            <label>
              {categories[parent[kind]]}
              <KitSelect
                className={control}
                multiple={multiple.includes(kind)}
                value={
                  multiple.includes(kind) ? field.value : (field.value[0] ?? "")
                }
                onChange={(e) =>
                  field.onChange(
                    Array.from(e.target.selectedOptions, (o) => o.value).filter(
                      Boolean,
                    ),
                  )
                }
              >
                {!multiple.includes(kind) && (
                  <option value="">انتخاب کنید</option>
                )}
                {parents.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {items.find((i) => i.id === p.parents[0])?.title}
                  </option>
                ))}
              </KitSelect>
            </label>
          )}
        />
      )}
      <label>
        مترادف‌ها با جداکننده «،»
        <input className={control} {...register("aliases")} />
      </label>
      {row && (
        <label>
          ادغام مترادف‌های گزینه بایگانی‌شده
          <KitSelect
            className={control}
            value=""
            onChange={(event) => {
              const source = items.find((i) => i.id === event.target.value);
              if (!source) return;
              const merged = new Set([
                ...form
                  .getValues("aliases")
                  .split(/[,،]/)
                  .map((s) => s.trim())
                  .filter(Boolean),
                source.title,
                ...source.aliases,
              ]);
              form.setValue("aliases", Array.from(merged).join("، "), {
                shouldDirty: true,
              });
            }}
          >
            <option value="">انتخاب اختیاری</option>
            {items
              .filter(
                (i) =>
                  i.kind === kind &&
                  !i.active &&
                  i.id !== row.id &&
                  i.parents.join() === row.parents.join(),
              )
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
          </KitSelect>
        </label>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label>
          آیکون
          <input className={control} maxLength={60} {...register("icon")} />
        </label>
        <label>
          ترتیب
          <input
            type="number"
            min={0}
            max={999999}
            required
            className={control}
            {...register("position", { valueAsNumber: true })}
          />
        </label>
      </div>
      {fields[kind]?.map(([key, title, type]) => {
        const name = `attributes.${key}` as const;
        return (
          <label key={key}>
            {title}{" "}
            {typeof type === "object" ? (
              <SelectController
                control={form.control}
                name={name}
                render={({ field }) => (
                  <KitSelect
                    className={control}
                    value={String(field.value ?? "")}
                    onBlur={field.onBlur}
                    onChange={(e) => field.onChange(e.target.value)}
                  >
                    {Object.entries(type).map(([v, t]) => (
                      <option key={v} value={v}>
                        {t}
                      </option>
                    ))}
                  </KitSelect>
                )}
              />
            ) : type === "boolean" ? (
              <input type="checkbox" {...register(name)} />
            ) : type === "number" ? (
              <input
                className={control}
                type="number"
                min={0}
                required
                {...register(name, { valueAsNumber: true })}
              />
            ) : (
              <textarea
                required
                className={control}
                maxLength={key === "text" ? 4000 : 100}
                {...register(name)}
              />
            )}
          </label>
        );
      })}
      <label>
        <input type="checkbox" {...register("active")} /> فعال
      </label>
      {children.length > 0 && (
        <p>
          این تغییر روی {children.length} گزینه مرتبط اثر دارد. برای بایگانی
          ابتدا وابستگی‌های فعال را جابه‌جا یا بایگانی کنید.
        </p>
      )}
      {row && (
        <details>
          <summary>
            نسخه {row.version} · {children.length} وابستگی فعال
          </summary>
          <p>{children.map((x) => x.title).join("، ")}</p>
          {history.data?.map(({ snapshot: s, changed, actor }) => (
            <div key={s.version} className="border-t py-2">
              <b>
                {s.version} · {s.title}
              </b>{" "}
              {new Date(changed).toLocaleString("fa-IR")}
              <p>
                {s.aliases.join("، ")} · {s.active ? "فعال" : "بایگانی"}
              </p>
              <p>{Object.values(s.attributes).map(String).join(" · ")}</p>
              <small className="break-all">ویرایشگر {actor}</small>
            </div>
          ))}
        </details>
      )}
      {(save.isError || Object.keys(errors).length > 0) && (
        <p role="alert" className="text-red-500">
          {errors.title?.message ??
            "مقادیر، عنوان تکراری، نسخه و وابستگی‌های فعال را بررسی کنید."}
        </p>
      )}
      <div className="flex gap-4">
        <button
          className="rounded-lg bg-primary px-5 py-2 font-bold text-black"
          disabled={save.isPending}
        >
          ذخیره
        </button>
        <button type="button" onClick={close}>
          انصراف
        </button>
      </div>
    </form>
  );
}
