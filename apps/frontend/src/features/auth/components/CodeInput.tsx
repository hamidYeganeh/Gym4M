import { messages as t } from "../messages";
export default function CodeInput({
  value,
  onChange,
  error,
  ...input
}: {
  value: string;
  onChange: (s: string) => void;
  error?: string;
}) {
  return (
    <div>
      <label className="block font-semibold">
        {t.code}
        <span
          dir="ltr"
          className="relative mt-2 grid grid-cols-6 gap-1 sm:gap-2 group"
        >
          <input
            {...input}
            aria-invalid={!!error}
            autoFocus
            className="absolute inset-0 w-full opacity-0 cursor-text"
            autoComplete="one-time-code"
            inputMode="numeric"
            value={value}
            onChange={(e) =>
              onChange(
                e.target.value
                  .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15))
                  .replace(/[^0-9]/g, "")
                  .slice(0, 6),
              )
            }
          />
          {Array.from({ length: 6 }, (_, i) => (
            <span
              aria-hidden
              key={i}
              className={
                "rounded-xl border grid place-items-center h-14 text-xl bg-gray-100 dark:bg-gray-700 transition " +
                (error
                  ? "border-red-500"
                  : i === Math.min(value.length, 5)
                    ? "group-focus-within:ring-2 ring-primary border-transparent"
                    : "border-transparent")
              }
            >
              {value[i]}
            </span>
          ))}
        </span>
      </label>
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
