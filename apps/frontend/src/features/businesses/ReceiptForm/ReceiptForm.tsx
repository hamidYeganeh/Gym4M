import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Entry, Reconcile } from "@repo/api/payments/payments.dto";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import Card from "@repo/ui/kit/Card";
import { schema } from "./ReceiptForm.schema";
import { payload } from "./ReceiptForm.mappers";
import type { Fields } from "./ReceiptForm.types";
import { net } from "../financialReport";
export default function ReceiptForm({
  entry,
  save,
  close,
  busy,
}: {
  entry: Entry;
  save: (v: Reconcile) => void;
  close: () => void;
  busy: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({ resolver: zodResolver(schema) });
  return (
    <Card>
      <form
        className="space-y-4"
        onSubmit={handleSubmit((v) => save(payload(entry, v)))}
      >
        <h5>
          {entry.status === "payable" ? "ثبت تسویه" : "ثبت بازپرداخت"} • سفارش{" "}
          {entry.id} • {entry.club}
        </h5>
        <p>
          مبلغ{" "}
          {(entry.status === "payable"
            ? net(entry)
            : Number(entry.rial) / 10
          ).toLocaleString("fa-IR")}{" "}
          تومان • ثبت رسید به‌تنهایی وجهی منتقل نمی‌کند.
        </p>
        <label className="block">
          شماره رسید
          <Input dir="ltr" autoFocus {...register("receipt")} />
        </label>
        {errors.receipt && <p role="alert">{errors.receipt.message}</p>}
        <div className="flex gap-2">
          <Button loading={busy} variant="solid" type="submit">
            ثبت سند
          </Button>
          <Button type="button" onClick={close}>
            انصراف
          </Button>
        </div>
      </form>
    </Card>
  );
}
