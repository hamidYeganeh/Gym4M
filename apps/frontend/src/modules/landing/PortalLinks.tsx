import Link from "next/link";
import { LuArrowLeft, LuDumbbell, LuShieldCheck } from "react-icons/lu";

const portals = [
  { role: "business", title: "کسب‌وکار", icon: LuDumbbell },
  { role: "admin", title: "مدیریت سامانه", icon: LuShieldCheck },
] as const;

export function PortalLinks() {
  return (
    <section id="access" className="mx-auto max-w-6xl scroll-mt-32 px-5 py-20">
      <h2 className="mb-6 text-center text-3xl font-black">ورود به پنل‌ها</h2>
      <Link href="/account" className="inline-flex py-3 text-primary font-bold">ورود یا ثبت‌نام ورزشکار</Link>
      <div className="grid gap-5 lg:grid-cols-2">
        {portals.map(({ role, title, icon: Icon }) => (
          <nav
            key={role}
            aria-label={title}
            className="mt-4 rounded-3xl border border-foreground/15 bg-foreground/[0.03] p-5"
          >
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold">
              <Icon className="text-primary" aria-hidden />
              {title}
            </h2>
            <div className="flex flex-wrap gap-3 text-sm font-bold">
              <Link
                className="flex min-h-12 grow items-center justify-center gap-2 rounded-xl bg-primary px-4 hover:opacity-85"
                href={`/${role}/auth/sign-in`}
              >
                ورود با رمز عبور <LuArrowLeft aria-hidden />
              </Link>
              <Link
                className="flex min-h-12 grow items-center justify-center rounded-xl border border-foreground/20 px-4 hover:border-primary"
                href={
                  role === "business"
                    ? "/business/auth/otp"
                    : "/admin/auth/forgot-password"
                }
              >
                {role === "business"
                  ? "ورود با کد پیامکی"
                  : "بازیابی رمز با پیامک"}
              </Link>
            </div>
          </nav>
        ))}
      </div>
    </section>
  );
}
