"use client";
import { useRef, useState } from "react";
import { UploadCloud, CheckCircle2, X, FileIcon } from "@repo/icons";
import { motion, AnimatePresence } from "framer-motion";
export interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "completed" | "error";
}
type Props = {
  files?: UploadedFile[];
  onFilesChange: (files: File[]) => void;
  onFileRemove?: (id: string) => void;
  onClose?: () => void;
  multiple?: boolean;
  disabled?: boolean;
  accept?: string;
  capture?: "environment";
  className?: string;
};
export function FileUploadCard({
  files = [],
  onFilesChange,
  onFileRemove,
  onClose,
  multiple = false,
  disabled,
  accept = "image/jpeg,image/png,image/webp",
  capture,
  className = "",
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [error, warn] = useState("");
  function receive(list: FileList | null) {
    if (disabled || !list?.length) return;
    const picked = Array.from(list);
    if (!multiple && picked.length > 1) return warn("یک فایل انتخاب کنید");
    if (
      picked.some(
        (file) =>
          !accept
            .split(",")
            .some((t) =>
              t.startsWith(".")
                ? file.name.toLowerCase().endsWith(t)
                : t.endsWith("/*")
                  ? file.type.startsWith(t.slice(0, -1))
                  : file.type === t,
            ),
      )
    )
      return warn("فرمت فایل مجاز نیست");
    warn("");
    onFilesChange(picked);
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={"w-full rounded-2xl border p-4 space-y-3 " + className}
    >
      <div className="flex items-center gap-3">
        <UploadCloud className="text-primary" />
        <b>
          {capture
            ? "تصویر بلیت"
            : accept.includes("csv")
              ? "صورتحساب بانکی"
              : "بارگذاری تصویر"}
        </b>
        {onClose && (
          <button type="button" aria-label="بستن" onClick={onClose}>
            <X />
          </button>
        )}
      </div>
      <input
        hidden
        ref={input}
        type="file"
        capture={capture}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          receive(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          receive(e.dataTransfer.files);
        }}
        className={
          "w-full grid justify-items-center gap-2 rounded-xl border-2 border-dashed py-6 px-3 text-center transition-colors " +
          (drag ? "bg-primary/10 border-primary" : "hover:border-primary/60")
        }
      >
        <UploadCloud size={32} />
        <span>{disabled ? "در حال بارگذاری…" : "فایل را اینجا رها کنید"}</span>
        <small dir="ltr">
          {accept.includes("csv")
            ? "CSV · 2 MB"
            : capture
              ? "Image"
              : "JPEG · PNG · WEBP"}
        </small>
        <span className="rounded-lg border px-4 py-2 text-sm">
          انتخاب از دستگاه
        </span>
      </button>
      {disabled && (
        <progress className="w-full h-1" aria-label="در حال بارگذاری" />
      )}
      {error && <p role="alert">{error}</p>}
      <ul>
        <AnimatePresence>
          {files.map((row) => (
            <motion.li
              layout
              key={row.id}
              exit={{ opacity: 0 }}
              className="flex gap-2 items-center"
            >
              <FileIcon />
              <span className="truncate">{row.file.name}</span>
              <small dir="ltr">{Math.ceil(row.file.size / 1024)} KB</small>
              {row.status === "completed" ? (
                <CheckCircle2 />
              ) : row.status === "error" ? (
                <span>خطا</span>
              ) : (
                <progress max={100} value={row.progress} />
              )}{" "}
              {onFileRemove && (
                <button
                  type="button"
                  aria-label="حذف فایل"
                  onClick={() => onFileRemove(row.id)}
                >
                  <X />
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </motion.div>
  );
}
