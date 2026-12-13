import { AuthForm } from "@/components/auth/AuthForm/AuthForm";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;
  return (
    <AuthForm
      role="business"
      screen="forgot-password"
      resetComplete={reset === "1"}
    />
  );
}
