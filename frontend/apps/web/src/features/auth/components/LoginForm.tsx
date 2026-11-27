"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input, Button } from "@/components/ui";
import { ADMIN_ROUTES } from "@/constants/routes";
import { startLogin, verifyLoginCode } from "../actions/authActions";
import type { ActionResult } from "@/lib/safe-action";

/** First field error, else the general error, else a fallback. */
function errorText(res: ActionResult<unknown>, fallback: string): string {
  const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
  return fieldError || res.error || fallback;
}

/** Only allow redirects back into the CMS (never to another site). */
function safeNext(next: string | null): string {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : ADMIN_ROUTES.DASHBOARD;
}

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<{ id: string; sentTo: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const notice =
    searchParams.get("reason") === "expired"
      ? "Your session has ended. Please sign in again."
      : searchParams.get("reset") === "1"
        ? "Your password has been set. Please sign in."
        : null;

  const handlePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    startTransition(async () => {
      const res = await startLogin({ email, password });
      if (res.success && res.data) {
        setChallenge({ id: res.data.challengeId, sentTo: res.data.sentTo });
        setPassword("");
        setCode("");
      } else {
        setErrorMessage(errorText(res, "Could not sign in."));
      }
    });
  };

  const handleCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    setErrorMessage(null);
    startTransition(async () => {
      const res = await verifyLoginCode({ challengeId: challenge.id, code });
      if (res.success) {
        router.replace(safeNext(searchParams.get("next")));
        router.refresh();
      } else {
        setErrorMessage(errorText(res, "Could not verify the code."));
      }
    });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-primary">සන්දේශය CMS</h2>
        <p className="mt-1 text-xs text-muted-foreground uppercase tracking-widest font-semibold">
          Editorial Staff Access Portal
        </p>
      </div>

      {notice && !errorMessage && !challenge && (
        <div className="mb-4 p-3 rounded-md bg-secondary text-foreground text-xs font-semibold">
          {notice}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-md bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-xs font-semibold"
        >
          {errorMessage}
        </div>
      )}

      {!challenge ? (
        <form onSubmit={handlePassword} className="space-y-4">
          <Input
            id="login-email"
            label="Staff Email"
            type="email"
            autoComplete="username"
            placeholder="admin@sandeshaya.lk"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isPending} className="w-full">
            Continue
          </Button>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Verified editorial staff only.</span>
            <Link
              href={ADMIN_ROUTES.FORGOT_PASSWORD}
              className="font-semibold text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCode} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            We sent a 6-digit sign-in code to{" "}
            <span className="font-semibold text-foreground">{challenge.sentTo}</span>.
          </p>
          <Input
            id="login-code"
            label="Verification Code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            autoFocus
            required
          />
          <Button type="submit" isLoading={isPending} className="w-full">
            Verify & Enter Dashboard
          </Button>
          <button
            type="button"
            onClick={() => {
              setChallenge(null);
              setErrorMessage(null);
            }}
            className="w-full text-xs text-muted-foreground hover:text-foreground text-center"
          >
            ← Start again
          </button>
        </form>
      )}
    </div>
  );
};
