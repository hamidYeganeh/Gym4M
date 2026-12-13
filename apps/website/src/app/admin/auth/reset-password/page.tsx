import { AuthForm } from "@/components/auth/AuthForm/AuthForm";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string }>;
}) {
  const { challenge } = await searchParams;
  return (
    <AuthForm
      role="admin"
      screen="reset-password"
      resetComplete={false}
      resetId={challenge}
    />
  );
}
