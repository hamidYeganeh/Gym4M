import { SignIn } from "@/features/auth/screens/SignIn";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  return (
    <SignIn role="business" complete={(await searchParams).reset === "1"} />
  );
}
