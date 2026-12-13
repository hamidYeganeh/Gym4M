import { PortalSignOut } from "@/components/auth/portal-sign-out";
export default function Page() {
  return (
    <main className="container mx-auto p-8 flex justify-between items-center">
      <h2>Business dashboard</h2>
      <PortalSignOut role="business" />
    </main>
  );
}
