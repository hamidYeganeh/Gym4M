"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Input from "@repo/ui/kit/Input";
import Button from "@repo/ui/kit/Button";
import PasswordInput from "@/ecme/components/shared/PasswordInput";
import { authRequest, type AuthRole } from "./auth-request";
import { messages } from "./messages";

type Screen =
  "sign-in" | "otp" | "forgot-password" | "reset-password" | "set-password";
const digits = (s: string) =>
  s
    .trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) =>
      String(d.charCodeAt(0) & 15),
    );
const mobile = /^(?:0|\+98)?9\d{9}$/;
export function AuthForm({
  role,
  screen,
  resetComplete,
  resetId,
}: {
  role: AuthRole;
  screen: Screen;
  resetComplete: boolean;
  resetId?: string;
}) {
  const [fa, setFa] = useState(false);
  const t = fa ? messages.fa : messages.en;
  const base = "/" + role + "/auth/";
  const login = screen === "sign-in",
    otp = screen === "otp",
    reset = screen === "reset-password",
    setup = screen === "set-password";
  const admin = login && role === "admin";
  const [id, setId] = useState(resetId ?? "");
  const [seconds, setSeconds] = useState(resetId ? 60 : 0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<"invalid" | "failed" | "limit" | null>(
    null,
  );
  const verify = (otp || reset) && !!id;
  const askPhone = !verify && !setup;
  const create = setup || (reset && verify);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  const schema = z
    .object({
      phone: z.string(),
      code: z.string(),
      password: z.string(),
      confirm: z.string(),
    })
    .superRefine((v, ctx) => {
      const issue = (field: keyof typeof v, message: string) =>
        ctx.addIssue({ code: "custom", path: [field], message });
      if (
        askPhone &&
        !mobile.test(digits(v.phone)) &&
        !(admin && /^[a-z][a-z0-9._-]{2,63}$/i.test(v.phone.trim()))
      )
        issue("phone", admin ? t.required : t.invalidPhone);
      if (verify && !/^\d{6}$/.test(digits(v.code)))
        issue("code", t.invalidCode);
      if (login && (!v.password || v.password.length > 128))
        issue("password", t.invalidPassword);
      if (create && (v.password.length < 12 || v.password.length > 128))
        issue("password", t.length);
      if (create && v.confirm !== v.password) issue("confirm", t.match);
    });
  const {
    register,
    handleSubmit,
    clearErrors,
    getValues,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { phone: "", password: "", code: "", confirm: "" },
  });
  async function send(phone: string) {
    setSending(true);
    setError(null);
    try {
      const res = await authRequest(role, otp ? "otp" : "forgot-password", {
        phoneNumber: digits(phone),
      });
      if (!res.ok) return setError(res.status === 429 ? "limit" : "failed");
      const { challengeId } = await res.json();
      if (!challengeId) throw Error();
      if (!otp) {
        window.location.replace(
          base + "reset-password?challenge=" + encodeURIComponent(challengeId),
        );
        return;
      }
      resetField("code");
      setId(challengeId);
      setSeconds(60);
    } catch {
      setError("failed");
    } finally {
      setSending(false);
    }
  }
  const submit = handleSubmit(async (v) => {
    if (askPhone && !login) return send(v.phone);
    setError(null);
    const data: Record<string, string> = {};
    if (login) {
      data[admin ? "username" : "phoneNumber"] = digits(v.phone);
      data.password = v.password;
    }
    if (verify) {
      data.challengeId = id;
      data.code = digits(v.code);
    }
    if (create) data.newPassword = v.password;
    try {
      const res = await authRequest(
        role,
        login ? "login" : otp ? "otp/confirm" : screen,
        data,
      );
      if (setup && res.status === 401)
        return window.location.replace(base + "sign-in");
      if (!res.ok)
        return setError(
          res.status === 429
            ? "limit"
            : [400, 401].includes(res.status)
              ? "invalid"
              : "failed",
        );
      if (reset) return window.location.replace(base + "sign-in?reset=1");
      const session = await res.json();
      window.location.replace(
        session.requiresPasswordSetup ? base + "set-password" : "/" + role,
      );
    } catch {
      setError("failed");
    }
  });
  function field(
    name: keyof z.infer<typeof schema>,
    label: string,
    autoComplete: string,
  ) {
    const Control =
      name === "password" || name === "confirm" ? PasswordInput : Input;
    return (
      <div>
        <label className="block font-semibold mb-2" htmlFor={name}>
          {label}
        </label>
        <Control
          id={name}
          dir="ltr"
          autoComplete={autoComplete}
          inputMode={
            name === "code"
              ? "numeric"
              : name === "phone" && !admin
                ? "tel"
                : undefined
          }
          invalid={!!errors[name]}
          {...register(name)}
        />
        {errors[name] && (
          <p role="alert" className="text-red-600 mt-1">
            {errors[name].message}
          </p>
        )}
      </div>
    );
  }
  return (
    <section dir={fa ? "rtl" : "ltr"} lang={fa ? "fa" : "en"}>
      <div className="flex justify-between mb-8">
        <strong>Gym4Me / {t[role]}</strong>
        <button
          type="button"
          onClick={() => {
            clearErrors();
            setFa(!fa);
          }}
        >
          {fa ? "English" : "فارسی"}
        </button>
      </div>
      <h2 className="mb-6">{t[screen]}</h2>
      {resetComplete && login && <p role="status">{t.done}</p>}
      {verify && <p className="mb-4">{t.sent}</p>}
      <form noValidate onSubmit={submit}>
        <fieldset disabled={isSubmitting || sending} className="space-y-5">
          {askPhone &&
            field(
              "phone",
              admin ? t.username : t.phone,
              login ? "username" : "tel",
            )}
          {verify && field("code", t.code, "one-time-code")}
          {(create || login) &&
            field(
              "password",
              create ? t.newPassword : t.password,
              create ? "new-password" : "current-password",
            )}
          {create && field("confirm", t.confirm, "new-password")}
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
            onClick={() => {
              void send(getValues("phone"));
              clearErrors();
            }}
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
