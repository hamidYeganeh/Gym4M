"use client";
import Image from "next/image";
import Link from "next/link";
import { PiHouseDuotone } from "react-icons/pi";
import { useSession } from "@repo/api/auth/auth.hooks";
import { PortalSignOut } from "@/features/auth/components/PortalSignOut";
import { StackedLayout } from "@/components/StackedLayout";
import Header from "@/ecme/components/template/Header";
function BusinessNavigation() {
  return (
    <aside className="hidden lg:flex border-e bg-white dark:bg-gray-900">
      <div className="w-20 flex flex-col items-center py-4 gap-6 border-e">
        <Image src="/gym4me.png" alt="Gym4Me" width={46} height={46} />
        <Link
          href="/business"
          aria-label="???????"
          className="p-3 text-primary bg-primary-subtle rounded-xl"
        >
          <PiHouseDuotone size={24} />
        </Link>
      </div>
      <nav className="w-52 px-4 py-6">
        <h5 className="mb-8">????????</h5>
        <Link
          href="/business"
          aria-current="page"
          className="block rounded-xl p-3 bg-primary-subtle font-semibold text-primary"
        >
          ???????
        </Link>
      </nav>
    </aside>
  );
}
export default function BusinessDashboard() {
  const { data } = useSession("business");
  return (
    <StackedLayout
      navigation={<BusinessNavigation />}
      header={
        <Header
          headerStart={
            <div className="flex items-center gap-3">
              <Image
                className="lg:hidden"
                src="/gym4me.png"
                alt="Gym4Me"
                width={40}
                height={40}
              />
              {data?.user.firstname} {data?.user.lastname}
            </div>
          }
          headerEnd={<PortalSignOut role="business" />}
        />
      }
    >
      <main className="container mx-auto p-8">
        <h2>??????? ????????</h2>
      </main>
    </StackedLayout>
  );
}
