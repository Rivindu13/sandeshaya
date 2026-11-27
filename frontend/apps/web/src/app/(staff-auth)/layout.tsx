import React, { Suspense } from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";

export const metadata = {
  robots: { index: false, follow: false },
};

/** Sign-in, forgot-password and set-password pages (no CMS sidebar). */
export default function StaffAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Suspense fallback={<div className="h-96 w-full max-w-md rounded-xl border border-border bg-card" />}>
        {children}
      </Suspense>
      <div className="mt-6 text-center">
        <Link href={PUBLIC_ROUTES.HOME} className="text-xs text-muted-foreground hover:text-foreground">
          ← Return to Public News Website
        </Link>
      </div>
    </div>
  );
}
