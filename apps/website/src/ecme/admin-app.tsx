import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Router, createPath, type Navigator } from "react-router";
import Theme from "./components/template/Theme";
import Layout from "./components/layouts";
import { AuthProvider } from "./auth";
import Views from "./features";
import type { User } from "./@types/auth";
import "./locales";
import "./mock";

export default function AdminApp({ user }: { user: User }) {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const navigator = useMemo<Navigator>(() => {
    const href: Navigator["createHref"] = (to) => typeof to === "string" ? to : createPath(to);
    return {
      createHref: href,
      push: (to) => router.push(href(to)),
      replace: (to) => router.replace(href(to)),
      go: (delta) => window.history.go(delta),
    };
  }, [router]);

  return (
    <Router basename="/admin" navigator={navigator} location={{
      pathname,
      search: query ? "?" + query : "",
      hash: window.location.hash,
      key: pathname + "?" + query,
    }}>
      <Theme>
        <AuthProvider user={user}>
          <Layout><Views /></Layout>
        </AuthProvider>
      </Theme>
    </Router>
  );
}
