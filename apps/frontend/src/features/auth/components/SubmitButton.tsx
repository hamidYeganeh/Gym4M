import Button from "@repo/ui/kit/Button";
import { ApiError } from "@repo/api/http";
import { messages as t } from "../messages";
function message(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 503)
      return "ارسال پیامک در دسترس نیست. یک دقیقه دیگر دوباره تلاش کنید.";
    if (error.status === 429) return t.limit;
    if ([400, 401].includes(error.status)) return t.invalid;
  }
  return t.failed;
}
export function SubmitButton({
  pending,
  error,
  label,
}: {
  pending: boolean;
  error: unknown;
  label: string;
}) {
  return (
    <>
      {!!error && (
        <p role="alert" className="text-red-600">
          {message(error)}
        </p>
      )}
      <Button
        type="submit"
        block
        variant="solid"
        loading={pending}
        disabled={pending}
      >
        {label}
      </Button>
    </>
  );
}
