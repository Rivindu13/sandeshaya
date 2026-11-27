"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { ADMIN_ROUTES } from "@/constants/routes";
import { requestPasswordReset, resetPassword } from "../actions/authActions";
import type { ActionResult } from "@/lib/safe-action";

function errorText(res: ActionResult<unknown>, fallback: string): string {
  const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
  return fieldError || res.error || fallback;
}

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-md">
    <div className="text-center mb-6">
      <h2 className="text-2xl font-black text-primary">සන්දේශය CMS</h2>
      <p className="mt-1 text-xs text-muted-foreground uppercase tracking-widest font-semibold">
        {title}
      </p>
    </div>
    {children}
  </div>
);

const Alert: React.FC<{ tone: "error" | "info"; children: React.ReactNode }> = ({
  tone,
  children,
}) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={`mb-4 p-3 rounded-md text-xs font-semibold ${
      tone === "error"
        ? "bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
        : "bg-secondary text-foreground"
    }`}
  >
    {children}
  </div>
);

const BackToLogin = () => (
  <Link
    href={ADMIN_ROUTES.LOGIN}
    className="block text-center text-xs text-muted-foreground hover:text-foreground"
  >
    ← Back to sign in
  </Link>
);

export const ForgotPasswordForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await requestPasswordReset({ email });
      if (res.success && res.data) setSent(res.data.message);
      else setError(errorText(res, "Could not send the reset link."));
    });
  };

  return (
    <Card title="Reset your password">
      {error && <Alert tone="error">{error}</Alert>}
      {sent ? (
        <div className="space-y-4">
          <Alert tone="info">{sent}</Alert>
          <BackToLogin />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter your staff email. We&apos;ll send a link to choose a new password.
          </p>
          <Input
            id="forgot-email"
            label="Staff Email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isPending} className="w-full">
            Send reset link
          </Button>
          <BackToLogin />
        </form>
      )}
    </Card>
  );
};

export const ResetPasswordForm: React.FC<{ token: string }> = ({ token }) => {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!token) {
    return (
      <Card title="Set your password">
        <Alert tone="error">This link is incomplete. Please use the full link from your email.</Alert>
        <BackToLogin />
      </Card>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await resetPassword({ token, password, confirm });
      if (res.success) router.replace(`${ADMIN_ROUTES.LOGIN}?reset=1`);
      else setError(errorText(res, "Could not set the password."));
    });
  };

  return (
    <Card title="Set your password">
      {error && <Alert tone="error">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="new-password"
          label="New Password"
          type="password"
          autoComplete="new-password"
          helperText="At least 10 characters. A short sentence is easy to remember."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Input
          id="confirm-password"
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
        <Button type="submit" isLoading={isPending} className="w-full">
          Save password
        </Button>
        <BackToLogin />
      </form>
    </Card>
  );
};
