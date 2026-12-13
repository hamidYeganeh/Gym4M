import Image from "next/image";
import Link from "next/link";
import {
  LuArrowLeft,
  LuChartNoAxesCombined,
  LuUsers,
  LuShieldCheck,
} from "react-icons/lu";
import { LandingFooter, LandingHeader } from "./Navigation";
import { PortalLinks } from "./PortalLinks";
import { Preview } from "./Preview";
import { DashboardGallery } from "./DashboardGallery";
import styles from "./landing.module.css";

const features = [
  {
    icon: LuUsers,
    title: "مدیریت کاربران",
    text: "فهرست کاربران را جست‌وجو کنید و اطلاعات هر حساب را ببینید.",
    href: "/admin/users",
  },
  {
    icon: LuShieldCheck,
    title: "بررسی درخواست‌ها",
    text: "درخواست‌های مربیان و صاحبان باشگاه را بررسی و تأیید یا رد کنید.",
    href: "/admin/users/roles",
  },
  {
    icon: LuChartNoAxesCombined,
    title: "داشبوردهای مدیریتی",
    text: "نمونه‌های فروش، تحلیل داده‌ها، پروژه‌ها و بازاریابی را مقایسه کنید.",
    href: "/landing/demos",
  },
];

function Hero() {
  return (
    <section className={styles.hero}>
      <div className="mx-auto max-w-6xl px-5 pt-16 text-center md:pt-24">
        <h1 className="text-4xl leading-[1.55] font-black sm:text-6xl lg:text-7xl">
          مدیریت باشگاه،{" "}
          <span className="bg-linear-to-l from-green-700 to-teal-600 bg-clip-text text-transparent dark:from-primary dark:to-cyan-300">
            در یک نگاه
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 opacity-75 sm:text-xl">
          از بررسی درخواست مربیان تا مدیریت کاربران، همه را از پنل Gym4Me دنبال
          کنید.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 font-bold">
          <Link
            className="flex items-center gap-3 rounded-xl bg-primary px-6 py-3 hover:opacity-85"
            href="#access"
          >
            انتخاب پنل <LuArrowLeft />
          </Link>
          <Link
            className="rounded-xl border border-foreground/20 bg-background px-6 py-3 hover:border-primary"
            href="/landing/demos"
          >
            مشاهده دمو
          </Link>
        </div>
        <div className="mt-14 [mask-image:linear-gradient(black_70%,transparent)]">
          <Preview path="hero/hero" title="پیش‌نمایش محیط مدیریت" />
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-6xl scroll-mt-32 px-5 py-16"
    >
      <h2 className="text-center text-3xl font-black">امکانات پنل مدیریت</h2>
      <div className="mt-9 grid gap-5 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text, href }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-7 transition-colors hover:border-primary"
          >
            <Icon className="mb-6 text-3xl text-primary" />
            <h3 className="flex items-center justify-between text-xl font-bold">
              {title}
              <LuArrowLeft className="group-hover:text-primary" />
            </h3>
            <p className="mt-3 leading-8 opacity-70">{text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Technology() {
  return (
    <section className="border-y border-foreground/10 bg-foreground/[0.025] px-5 py-10">
      <h2 className="mb-8 text-center text-xl font-bold">فناوری‌های Gym4Me</h2>
      <div dir="ltr" className="flex flex-wrap justify-center gap-8 sm:gap-16">
        {["React", "TypeScript", "Tailwind", "Zod", "Zustand"].map((name) => (
          <div key={name} className="flex items-center gap-2 font-bold">
            <Image
              src={`/img/landing/tech/${name.toLowerCase()}.png`}
              width={32}
              height={32}
              alt=""
            />
            {name}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div id="top">
      <LandingHeader />
      <main>
        <Hero />
        <Features />
        <h2 className="mt-12 text-center text-3xl font-black">
          پیش‌نمایش داشبوردها
        </h2>
        <DashboardGallery />
        <Technology />
        <PortalLinks />
      </main>
      <LandingFooter />
    </div>
  );
}
