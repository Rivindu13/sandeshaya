import React from "react";
import { requireAdmin } from "@/lib/auth";
import { listUsers } from "../server/userQueries";
import { UserManagementClient } from "../components/UserManagementClient";

/** Admin-only screen for Editor accounts (the page wraps it in an AccessGate). */
export async function UserManagementView() {
  const session = await requireAdmin();
  const users = await listUsers(session.token);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          User Accounts (පරිශීලක ගිණුම්)
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create or delete Editor accounts and choose what each Editor can do. New Editors
          receive an email with a link to set their own password. Only the Admin can see this
          page.
        </p>
      </div>

      <UserManagementClient users={users} currentUserId={session.user.id} />
    </div>
  );
}
