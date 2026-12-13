import { AuthForm } from "@/components/auth/auth-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;
  return (
    <AuthForm
      role="admin"
      screen="forgot-password"
      resetComplete={reset === "1"}
    />
  );
}
