"use client";
import Button from "@repo/ui/kit/Button";
import { AuthField } from "./AuthField";
import { useAuthForm } from "./useAuthForm";
import type { AuthFormProps } from "./AuthForm.types";
export function AuthForm(props: AuthFormProps) {
  const { role, screen, resetComplete } = props;
  const {
    fa,
    t,
    base,
    login,
    otp,
    reset,
    setup,
    admin,
    verify,
    askPhone,
    create,
    seconds,
    error,
    isSubmitting,
    sending,
    submit,
    register,
    errors,
    toggleLanguage,
    resend,
  } = useAuthForm(props);
  return (
    <section dir={fa ? "rtl" : "ltr"} lang={fa ? "fa" : "en"}>
      <div className="flex justify-between mb-8">
        <strong>Gym4Me / {t[role]}</strong>
        <button type="button" onClick={toggleLanguage}>
          {fa ? "English" : "فارسی"}
        </button>
      </div>
      <h2 className="mb-6">{t[screen]}</h2>
      {resetComplete && login && <p role="status">{t.done}</p>}
      {verify && <p className="mb-4">{t.sent}</p>}
      <form noValidate onSubmit={submit}>
        <fieldset disabled={isSubmitting || sending} className="space-y-5">
          {askPhone && (
            <AuthField
              registration={register("phone")}
              error={errors.phone?.message}
              label={admin ? t.username : t.phone}
              autoComplete={login ? "username" : "tel"}
              inputMode={admin ? undefined : "tel"}
            />
          )}
          {verify && (
            <AuthField
              registration={register("code")}
              error={errors.code?.message}
              label={t.code}
              autoComplete="one-time-code"
              inputMode="numeric"
            />
          )}
          {(create || login) && (
            <AuthField
              registration={register("password")}
              error={errors.password?.message}
              label={create ? t.newPassword : t.password}
              autoComplete={create ? "new-password" : "current-password"}
            />
          )}
          {create && (
            <AuthField
              registration={register("confirm")}
              error={errors.confirm?.message}
              label={t.confirm}
              autoComplete="new-password"
            />
          )}
          {error && (
            <p role="alert" className="text-red-600">
              {t[error]}
            </p>
          )}
          <Button block variant="solid" type="submit" loading={isSubmitting}>
            {create || login ? t[screen] : verify ? t.verify : t.send}
          </Button>
        </fieldset>
      </form>
      <div className="mt-6 flex flex-col gap-3 text-center font-semibold text-primary">
        {login && <a href={base + "forgot-password"}>{t["forgot-password"]}</a>}
        {login && role === "business" && <a href={base + "otp"}>{t.otp}</a>}
        {otp && verify && (
          <button
            disabled={seconds > 0 || isSubmitting || sending}
            onClick={resend}
          >
            {t.resend} {seconds || ""}
          </button>
        )}
        {reset &&
          verify &&
          (seconds ? (
            <span>
              {t.resend} {seconds}
            </span>
          ) : (
            <a href={base + "forgot-password"}>{t.resend}</a>
          ))}
        {!login && !setup && <a href={base + "sign-in"}>{t["sign-in"]}</a>}
      </div>
    </section>
  );
}
