"use client";
import type { ReactNode } from "react";
import DataTable, { type CellContext } from "./DataTable";
type Field<T> = [string, (item: T) => ReactNode];
function RecordCell<T>({ row, column }: CellContext<T, unknown>) {
  const render = column.columnDef.meta as Field<T>[1];
  return (
    <div className="whitespace-normal break-words">{render(row.original)}</div>
  );
}
export default function Records<T>({
  rows,
  fields,
  emptyMessage,
}: {
  rows: T[];
  fields: Field<T>[];
  emptyMessage?: string;
}) {
  return (
    <div dir="rtl" className="panel-records min-w-0 max-w-full col-span-full">
      <DataTable<T>
        data={rows}
        hidePagination
        emptyMessage={emptyMessage}
        columns={fields.map(([header, render], index) => ({
          id: String(index),
          header,
          enableSorting: false,
          cell: RecordCell<T>,
          meta: render,
        }))}
      />
    </div>
  );
}
