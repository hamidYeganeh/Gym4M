import Link from "next/link";
import Image from "next/image";
import type { AuthRole } from "@repo/api/auth/auth.dto";
import { messages } from "../messages";
export function AuthHeading({
  role,
  title,
}: {
  role: AuthRole;
  title: string;
}) {
  return (
    <header className="mb-6">
      <Link href="/" className="flex items-center gap-2 mb-8 w-fit font-bold">
        <Image src="/gym4me.png" width={48} height={48} alt="" />
        Gym4Me / {messages[role]}
      </Link>
      <h2>{title}</h2>
    </header>
  );
}
