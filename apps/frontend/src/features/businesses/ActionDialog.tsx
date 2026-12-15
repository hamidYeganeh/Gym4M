import Dialog from "@repo/ui/kit/Dialog";
import Button from "@repo/ui/kit/Button";
export default function ActionDialog({
  title,
  children,
  close,
  submit,
  busy,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
  submit: () => void;
  busy: boolean;
}) {
  return (
    <Dialog isOpen onClose={close} onRequestClose={close}>
      <div className="space-y-5" dir="rtl">
        <h4>{title}</h4>
        {children}
        <div className="flex justify-end gap-3">
          <Button type="button" disabled={busy} onClick={close}>
            انصراف
          </Button>
          <Button variant="solid" type="button" loading={busy} onClick={submit}>
            تأیید
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
