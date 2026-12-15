"use client";
import { useState } from "react";
import { compareStatement } from "./statement";
import type { Entry } from "@repo/api/payments/payments.dto";
export function StatementCheck({ rows }: { rows: Entry[] }) {
  const [file, setFile] = useState("");
  const [error, setError] = useState(false);
  const result = file ? compareStatement(rows, file) : null;
  return (
    <details className="p-5 border rounded-2xl">
      <summary className="cursor-pointer">
        مغایرت‌گیری با صورتحساب بانکی
      </summary>
      <p className="my-3">
        پرداخت‌های دارای مرجع در نتایج فعلی با فایل CSV به ریال مقایسه می‌شوند.
        سطر اول باید <code dir="ltr">reference,amount_rial</code> باشد. فایل از
        مرورگر خارج نمی‌شود.
      </p>
      <input
        type="file"
        accept=".csv,text/csv"
        aria-label="صورتحساب بانکی"
        onChange={async (e) => {
          const input = e.currentTarget,
            selected = input.files?.[0];
          setFile("");
          setError(false);
          if (!selected) return;
          try {
            if (selected.size > 2_000_000) throw Error();
            const text = await selected.text();
            compareStatement(rows, text);
            if (input.files?.[0] === selected) setFile(text);
          } catch {
            setError(true);
          }
        }}
      />
      {error && (
        <p role="alert">فایل نامعتبر است یا بیش از ۲ مگابایت حجم دارد.</p>
      )}
      {result && (
        <div role="status">
          <b>
            {result.count.toLocaleString("fa-IR")} ردیف •{" "}
            {result.problems.length.toLocaleString("fa-IR")} مغایرت
          </b>
          <ul className="max-h-56 overflow-y-auto">
            {result.problems.map((p, i) => (
              <li className="break-all" key={i}>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    </details>
  );
}
