import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@/@types/auth";
import PageContainer from "@/components/template/PageContainer";
import Theme from "./components/template/Theme";
import PostLoginLayout from "./components/layouts/PostLoginLayout";
import { useThemeStore } from "./store/themeStore";
import { AuthProvider } from "./auth";
import "./locales";
import "./mock";

export default function AdminApp({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  const layout = useThemeStore(state => state.layout.type);
  return (
    <Theme>
      <AuthProvider user={user}>
        <PostLoginLayout layoutType={layout}>
          <PageContainer
            pageContainerType={pathname.startsWith("/admin/dashboards/") ? "contained" : "default"}
            pageBackgroundType={pathname === "/admin/dashboards/analytic" ? "plain" : undefined}
          >
            {children}
          </PageContainer>
        </PostLoginLayout>
      </AuthProvider>
    </Theme>
  );
}
