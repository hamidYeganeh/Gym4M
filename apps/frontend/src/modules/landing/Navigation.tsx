import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-xl font-black"
      dir="ltr"
    >
      <Image src="/gym4me.png" alt="" width={40} height={40} />
      Gym4Me
    </Link>
  );
}

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/90 backdrop-blur-xl">
      <nav
        aria-label="منوی اصلی"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3 text-sm font-bold"
      >
        <Brand />
        <div className="order-last flex w-full justify-center gap-7 sm:order-none sm:w-auto [&_a:hover]:text-primary">
          <Link href="/#features">امکانات</Link>
          <Link href="/admin/operations">داشبورد مدیریت</Link>
          <Link href="/#access">پنل‌ها</Link>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/business/auth/sign-in"
            className="rounded-full bg-primary px-5 py-2.5"
          >
            ورود به باشگاه
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-foreground/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-9">
        <Brand />
        <Link href="/admin/auth/sign-in">ورود مدیریت</Link>
        <Link href="/business/auth/otp">ورود پیامکی کسب‌وکار</Link>
        <a href="#top">بازگشت به بالا ↑</a>
      </div>
    </footer>
  );
}
