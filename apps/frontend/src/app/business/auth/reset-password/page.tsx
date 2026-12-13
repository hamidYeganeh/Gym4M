import { ResetPassword } from "@/features/auth/screens/ResetPassword";
import { ForgotPassword } from "@/features/auth/screens/ForgotPassword";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string | string[] }>;
}) {
  const { challenge } = await searchParams;
  if (typeof challenge !== "string" || !challenge)
    return <ForgotPassword role="business" />;
  return <ResetPassword role="business" challengeId={challenge} />;
}
