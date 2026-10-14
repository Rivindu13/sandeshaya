"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Button } from "@/components/ui";
import { ADMIN_ROUTES } from "@/constants/routes";

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"identifier" | "otp">("identifier");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      setStep("otp");
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      router.push(ADMIN_ROUTES.DASHBOARD);
    }, 600);
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-primary">සන්දේශය CMS</h2>
        <p className="mt-1 text-xs text-muted-foreground uppercase tracking-widest font-semibold">
          Editorial Staff Access Portal
        </p>
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 rounded-md bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      {step === "identifier" ? (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <Input
            label="Staff Email or Phone"
            type="email"
            placeholder="admin@sandeshaya.lk"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isLoading} className="w-full">
            Send Login Code
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Access restricted to verified editorial staff accounts.
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <Input
            label="Verification Code (OTP)"
            type="text"
            placeholder="6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isLoading} className="w-full">
            Verify & Enter Dashboard
          </Button>
          <button
            type="button"
            onClick={() => setStep("identifier")}
            className="w-full text-xs text-muted-foreground hover:text-foreground text-center"
          >
            ← Back to email input
          </button>
        </form>
      )}
    </div>
  );
};
