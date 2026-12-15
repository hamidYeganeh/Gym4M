import "./globals.css";
import "./studio.css";
import { Install } from "@/components/install";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ApiProvider } from "@repo/api/provider";
export const viewport = { themeColor: "#0b0b0e", viewportFit: "cover" };
export const metadata = {
  title: "Gym4Me | کشف باشگاه",
  icons: { icon: "/mark.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <ApiProvider>
          <Install />
          <AnimateUIProvider tempo={1}>{children}</AnimateUIProvider>
        </ApiProvider>
      </body>
    </html>
  );
}
