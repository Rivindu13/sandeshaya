import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ADMIN_ROUTES } from "@/constants/routes";
import { AdminLayout } from "./AdminLayout";

/**
 * Loads the signed-in CMS account on the server and hands it to the
 * (client) admin layout, so the sidebar only shows what this account may use.
 * A missing, expired or logged-out session goes back to the login page.
 */
export async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect(`${ADMIN_ROUTES.LOGIN}?reason=expired`);
  }

  // Only the account details go to the browser, never the session token.
  return <AdminLayout currentUser={session.user}>{children}</AdminLayout>;
}
