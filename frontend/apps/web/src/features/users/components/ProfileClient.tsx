"use client";

import React from "react";
import { Badge } from "@/components/ui";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { ALL_EDITOR_PERMISSIONS, PERMISSION_LABELS } from "@/constants/permissions";
import { updateOwnProfile } from "../actions/userActions";
import { AccountDetailsForm } from "./AccountDetailsForm";
import type { CmsUser } from "../types";

export interface ProfileClientProps {
  user: CmsUser;
}

/** A read-only label/value row, used for the Editor's profile. */
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-foreground">
        {value}
      </dd>
    </div>
  );
}

/**
 * The signed-in account's own profile.
 * - Admin: can change their own name and email.
 * - Editor: sees their name, email and permissions, but can't change them;
 *   only the Admin can (on the Users page).
 */
export const ProfileClient: React.FC<ProfileClientProps> = ({ user }) => {
  const isAdmin = user.role === ROLES.ADMIN;

  return (
    <div className="max-w-2xl space-y-6">
      <section
        aria-labelledby="profile-details-heading"
        className="rounded-lg border border-border bg-card p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 id="profile-details-heading" className="font-bold text-foreground">
            Account details
          </h3>
          <Badge variant={isAdmin ? "brand" : "outline"}>{ROLE_LABELS[user.role]}</Badge>
        </div>

        {isAdmin ? (
          <AccountDetailsForm
            idPrefix="own-profile"
            name={user.name}
            email={user.email}
            onSave={updateOwnProfile}
            successText="Your profile has been updated."
          />
        ) : (
          <>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailRow label="Full name (නම)" value={user.name} />
              <DetailRow label="Email (විද්‍යුත් තැපෑල)" value={user.email} />
            </dl>
            <p className="text-xs text-muted-foreground">
              🔒 Only the Admin can change your name or email. Ask the Admin if these details
              need to be updated.
            </p>
          </>
        )}
      </section>

      <section
        aria-labelledby="profile-access-heading"
        className="rounded-lg border border-border bg-card p-5 space-y-3"
      >
        <h3 id="profile-access-heading" className="font-bold text-foreground">
          Access (ප්‍රවේශ අවසර)
        </h3>
        {isAdmin ? (
          <p className="text-sm text-muted-foreground">
            As the Admin you can use every part of the CMS, approve and publish articles, and
            manage Editor accounts and their permissions.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              The Admin has given your account these permissions:
            </p>
            <ul className="space-y-2">
              {ALL_EDITOR_PERMISSIONS.map((permission) => {
                const allowed = user.permissions.includes(permission);
                const info = PERMISSION_LABELS[permission];
                return (
                  <li
                    key={permission}
                    className="flex items-start gap-3 rounded-md border border-border px-3 py-2"
                  >
                    <span
                      aria-hidden="true"
                      className={allowed ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}
                    >
                      {allowed ? "✓" : "✕"}
                    </span>
                    <span className="text-sm">
                      <span className={`font-semibold ${allowed ? "text-foreground" : "text-muted-foreground"}`}>
                        {info.label} ({info.sinhala})
                      </span>
                      <span className="sr-only">{allowed ? ": allowed" : ": not allowed"}</span>
                      <span className="block text-xs text-muted-foreground">{info.description}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
};
