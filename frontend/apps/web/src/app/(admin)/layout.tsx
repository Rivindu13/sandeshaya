import React, { Suspense } from "react";
import { AdminShell } from "@/components/layout/AdminShell";

export const metadata = {
  title: "Admin CMS | සන්දේශය (Sandeshaya)",
};

export default function AdminRouteGroupShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The shell reads the signed-in account (a per-request value), so it
    // renders inside Suspense with a plain skeleton while that loads.
    <Suspense
      fallback={
        <div className="min-h-screen flex bg-background text-foreground">
          <div className="hidden lg:block w-64 border-r border-border bg-card shrink-0" />
          <div className="flex-1 flex flex-col min-w-0">
            <div className="h-14 border-b border-border bg-card" />
            <div className="flex-1 p-6" />
          </div>
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
