import React from "react";
import { requireAuth } from "@/lib/auth";
import { getOwnAccount } from "../server/userQueries";
import { ProfileClient } from "../components/ProfileClient";

/** The signed-in account's own profile page (Admin and Editors). */
export async function ProfileView() {
  const session = await requireAuth();
  const user = await getOwnAccount(session.token);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          My Profile (මගේ පැතිකඩ)
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your CMS account details and what you can do in the CMS.
        </p>
      </div>

      <ProfileClient user={user} />
    </div>
  );
}
