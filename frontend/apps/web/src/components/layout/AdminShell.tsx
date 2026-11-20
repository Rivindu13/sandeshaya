import React from "react";
import { getSession } from "@/lib/auth";
import { AdminLayout } from "./AdminLayout";

/**
 * Loads the signed-in CMS account on the server and hands it to the
 * (client) admin layout, so the sidebar only shows what this account may use.
 */
export async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <AdminLayout currentUser={session?.user ?? null}>
      {children}
    </AdminLayout>
  );
}
