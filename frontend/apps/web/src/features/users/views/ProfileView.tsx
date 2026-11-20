import React from "react";
import { getSession } from "@/lib/auth";
import { getUserById } from "../server/userStore";
import { ProfileClient } from "../components/ProfileClient";

/** The signed-in account's own profile page (Admin and Editors). */
export async function ProfileView() {
  const session = await getSession();
  const user = session ? getUserById(session.user.id) : null;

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

      {user ? (
        <ProfileClient user={user} />
      ) : (
        <p className="text-sm text-muted-foreground">Please sign in to see your profile.</p>
      )}
    </div>
  );
}
