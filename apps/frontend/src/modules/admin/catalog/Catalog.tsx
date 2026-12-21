"use client";
import KitSelect from "@/components/shared/KitSelect";
import {
  ListTools,
  useRouteValue,
  usePagedList,
} from "@/features/portal/ListTools";
import { useState } from "react";
import { useCatalog } from "@repo/api/catalog/catalog.hooks";
import type { Entry } from "@repo/api/catalog/catalog.dto";
import { categories, control } from "./config";
import EntryForm from "./EntryForm/EntryForm";
const normalize = (s: string) =>
  s.trim().replaceAll("ي", "ی").replaceAll("ك", "ک").toLowerCase();
export default function Catalog() {
  const { data: items = [], isLoading, isError, refetch } = useCatalog();
  const [kind, setKind] = useRouteValue<string>("kind", "province");
  const [q, search] = useRouteValue<string>("q", "");
  const [status, filter] = useRouteValue<string>("status", "");
  const [row, edit] = useState<Entry>();
  const [revision, reset] = useState(0);
  function close() {
    edit(undefined);
    reset((n) => n + 1);
  }
  const list = items.filter(
    (x) =>
      x.kind === kind &&
      (!status ||
        (status === "ready"
          ? x.active &&
            x.attributes.state === "ready" &&
            Number(x.attributes.count) > 0
          : String(x.active) === status)) &&
      normalize([x.title, ...x.aliases].join(" ")).includes(normalize(q)),
  );
  const page = usePagedList(list, (x) => x.title, "catalog");
  return (
    <main dir="rtl" className="space-y-5">
      <h2>مدیریت اطلاعات پایه</h2>
      <ListTools>
        <KitSelect
          aria-label="دسته"
          className={control}
          value={kind}
          onChange={(e) => {
            close();
            setKind(e.target.value);
            filter("");
            search("");
          }}
        >
          {Object.entries(categories).map(([id, t]) => (
            <option key={id} value={id}>
              {t}
            </option>
          ))}
        </KitSelect>
        <input
          className={control}
          placeholder="جست‌وجوی عنوان یا مترادف"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <KitSelect
          className={control}
          aria-label="وضعیت"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">همه وضعیت‌ها</option>
          <option value="true">فعال</option>
          <option value="false">بایگانی</option>
          {kind === "equipment" && (
            <option value="ready">آماده بهره‌برداری</option>
          )}
        </KitSelect>
      </ListTools>
      {page.controls}
      {isError ? (
        <button onClick={() => refetch()}>
          دریافت ناموفق بود، تلاش دوباره
        </button>
      ) : isLoading ? (
        "در حال دریافت…"
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section>
            <div className="flex justify-between pb-3">
              <h4>
                {categories[kind]} ({list.length.toLocaleString("fa-IR")})
              </h4>
              <button className="text-primary" onClick={close}>
                ＋ افزودن
              </button>
            </div>
            {!list.length && <p>گزینه‌ای پیدا نشد.</p>}
            {page.data.map((x) => (
              <button
                key={x.id}
                onClick={() => edit(x)}
                className={
                  "flex w-full items-center justify-between border-b border-gray-400/30 py-4 text-start " +
                  (x.id === row?.id ? "text-primary" : "")
                }
              >
                <span>
                  {x.icon} {x.title}
                  <small className="block">
                    {items
                      .filter((i) => x.parents.includes(i.id))
                      .map((i) => i.title)
                      .join("، ")}{" "}
                    {x.aliases.join("، ")}
                  </small>
                </span>
                <small>{x.active ? "فعال" : "بایگانی"} · ویرایش</small>
              </button>
            ))}
          </section>
          <EntryForm
            key={row?.id ?? kind + revision}
            kind={kind}
            row={row}
            items={items}
            close={close}
          />
        </div>
      )}
    </main>
  );
}
