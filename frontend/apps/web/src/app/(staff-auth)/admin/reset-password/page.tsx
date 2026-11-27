import { ResetPasswordForm } from "@/features/auth/components/PasswordForms";

export const metadata = {
  title: "Set Password | සන්දේශය CMS",
  // The link carries a one-time token: don't leak it to other sites.
  referrer: "no-referrer" as const,
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token ?? ""} />;
}
