import RouteMotion from "@/components/RouteMotion";
import { ThemeProvider } from "next-themes";
import { ApiProvider } from "@repo/api/provider";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const iranSans = localFont({
  variable: "--font-iransans",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/IRANSansX-ThinD4.woff2", weight: "100" },
    { path: "./fonts/IRANSansX-UltraLightD4.woff2", weight: "200" },
    { path: "./fonts/IRANSansX-LightD4.woff2", weight: "300" },
    { path: "./fonts/IRANSansX-RegularD4.woff2", weight: "400" },
    { path: "./fonts/IRANSansX-MediumD4.woff2", weight: "500" },
    { path: "./fonts/IRANSansX-DemiBoldD4.woff2", weight: "600" },
    { path: "./fonts/IRANSansX-BoldD4.woff2", weight: "700" },
    { path: "./fonts/IRANSansX-ExtraBoldD4.woff2", weight: "800" },
    { path: "./fonts/IRANSansX-BlackD4.woff2", weight: "900" },
  ],
});
export const metadata: Metadata = {
  title: "Gym4Me",
  description: "سامانه مدیریت باشگاه",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", iranSans.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="gym4me-theme"
        >
          <ApiProvider>
            <RouteMotion>{children}</RouteMotion>
          </ApiProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
