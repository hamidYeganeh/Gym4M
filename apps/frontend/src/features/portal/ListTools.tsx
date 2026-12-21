"use client";
import KitSelect from "@/components/shared/KitSelect";
import { useState, useEffect } from "react";
import Dialog from "@repo/ui/kit/Dialog";
import Button from "@repo/ui/kit/Button";
import { TbAdjustmentsHorizontal, TbFileSpreadsheet } from "react-icons/tb";

export function useRouteValue<T extends string | number | boolean>(
  key: string,
  initial: T,
) {
  const [value, set] = useState<T>(initial);
  useEffect(() => {
    function restore() {
      const raw = new URLSearchParams(location.search).get(key);
      set(
        (raw === null
          ? initial
          : typeof initial === "number"
            ? Number.isSafeInteger(+raw) &&
              +raw > 0 &&
              +raw <= (key === "days" ? 30 : key === "pageSize" ? 100 : 1000000)
              ? +raw
              : initial
            : typeof initial === "boolean"
              ? raw === "true"
              : raw) as T,
      );
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [key, initial]);
  function update(next: T) {
    const url = new URL(location.href);
    if (next === initial || next === "") url.searchParams.delete(key);
    else url.searchParams.set(key, String(next));
    history.replaceState(null, "", url);
    set(next);
  }
  return [value, update] as const;
}
export function useOrder<T>(
  fields: Record<string, (row: T) => unknown>,
  reset: (page: number) => void,
) {
  const [sort, set] = useState({ key: "", desc: false });
  function order(rows: T[]) {
    const field = fields[sort.key];
    if (!field) return rows;
    return [...rows].sort(
      (a, b) =>
        String(field(a) ?? "").localeCompare(String(field(b) ?? ""), "fa", {
          numeric: true,
        }) * (sort.desc ? -1 : 1),
    );
  }
  function onSort({ key, order }: { key: string | number; order: string }) {
    set({ key: order ? String(key) : "", desc: order === "desc" });
    reset(1);
  }
  return { order, onSort };
}
export function ListTools({
  children,
  download,
  disabled = false,
  exportOnly = false,
}: {
  children: React.ReactNode;
  download?: () => unknown;
  disabled?: boolean;
  exportOnly?: boolean;
}) {
  const [mode, open] = useState("");
  const [busy, wait] = useState(false);
  const [error, fail] = useState(false);
  function close() {
    if (!busy) {
      open("");
      fail(false);
    }
  }
  const exporting = mode === "excel";
  return (
    <>
      {!exportOnly && (
        <Button
          icon={<TbAdjustmentsHorizontal />}
          onClick={() => open("filters")}
        >
          فیلترها
        </Button>
      )}
      {download && (
        <Button icon={<TbFileSpreadsheet />} onClick={() => open("excel")}>
          خروجی اکسل
        </Button>
      )}
      {mode && (
        <Dialog isOpen onClose={close} onRequestClose={close}>
          <section
            dir="rtl"
            className="space-y-5 max-h-[75vh] overflow-auto p-1"
          >
            <h4>{exporting ? "خروجی اکسل" : "فیلترهای فهرست"}</h4>
            <div className="list-fields">{children}</div>
            {error && (
              <p role="alert">ساخت فایل ناموفق بود. دوباره تلاش کنید.</p>
            )}
            <Button
              variant="solid"
              loading={busy}
              disabled={exporting && disabled}
              onClick={async () => {
                if (!exporting) {
                  close();
                  return;
                }
                wait(true);
                try {
                  await download?.();
                  open("");
                  fail(false);
                } catch {
                  fail(true);
                } finally {
                  wait(false);
                }
              }}
            >
              {exporting ? "دانلود فایل اکسل" : "نمایش نتایج"}
            </Button>
          </section>
        </Dialog>
      )}
    </>
  );
}

export function usePagedList<T>(
  rows: T[],
  field: (row: T) => string,
  key: string,
) {
  const [index, go] = useState(1);
  const [direction, sort] = useRouteValue<string>(key + "Order", "default");
  const sorted =
    direction === "default"
      ? rows
      : [...rows].sort(
          (a, b) =>
            field(a).localeCompare(field(b), "fa", { numeric: true }) *
            (direction === "desc" ? -1 : 1),
        );
  const count = rows.length,
    pageSize = 12,
    page = Math.min(index, Math.ceil(count / pageSize) || 1);
  const pagination = {
    page,
    pageSize,
    count,
    prev: page > 1 ? page - 1 : null,
    next: page * pageSize < count ? page + 1 : null,
  };
  const data = sorted.slice((page - 1) * pageSize, page * pageSize);
  const controls = (
    <div className="flex flex-wrap items-center gap-2 my-3">
      <KitSelect
        className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg"
        aria-label="ترتیب"
        value={direction}
        onChange={(e) => {
          sort(e.target.value);
          go(1);
        }}
      >
        <option value="default">ترتیب اصلی</option>
        <option value="asc">صعودی</option>
        <option value="desc">نزولی</option>
      </KitSelect>
      {count > pageSize && (
        <>
          <Button
            size="sm"
            disabled={!pagination.prev}
            onClick={() => go(page - 1)}
          >
            قبلی
          </Button>
          {page.toLocaleString("fa-IR")} از{" "}
          {Math.ceil(count / pageSize).toLocaleString("fa-IR")}
          <Button
            size="sm"
            disabled={!pagination.next}
            onClick={() => go(page + 1)}
          >
            بعدی
          </Button>
        </>
      )}
    </div>
  );
  return { pagination, data, controls };
}
