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
      <strong className="flex items-center gap-2 mb-8">
        <Image src="/gym4me.png" width={48} height={48} alt="" />
        Gym4Me / {messages[role]}
      </strong>
      <h2>{title}</h2>
    </header>
  );
}
