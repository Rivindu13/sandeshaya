import React from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { ROLES } from "@/constants/roles";
import { ADMIN_ROUTES } from "@/constants/routes";
import { hasPermission, PERMISSION_LABELS, type EditorPermission } from "@/constants/permissions";

export interface AccessGateProps {
  /** "admin" = Admin only; otherwise the Editor permission the page needs. */
  require: "admin" | EditorPermission;
  children: React.ReactNode;
}

/**
 * Server-side page guard. Shows the page only to the Admin, or to Editors the
 * Admin has given the needed permission; everyone else sees a short notice.
 * The matching server actions check the same rule, so hiding the page is not
 * the only protection.
 */
export async function AccessGate({ require, children }: AccessGateProps) {
  const session = await getSession();

  const allowed =
    session &&
    (require === "admin"
      ? session.user.role === ROLES.ADMIN
      : hasPermission(session.user, require));

  if (allowed) return <>{children}</>;

  const needed =
    require === "admin" ? "the Admin" : `the "${PERMISSION_LABELS[require].label}" permission`;

  return (
    <div className="mx-auto max-w-lg rounded-lg border border-border bg-card p-8 text-center space-y-3">
      <div className="text-3xl" aria-hidden="true">
        🔒
      </div>
      <h2 className="text-lg font-bold text-foreground">
        ඔබට මෙම පිටුවට ප්‍රවේශය නැත (No access)
      </h2>
      <p className="text-sm text-muted-foreground">
        This page needs {needed}. Ask the Admin if you need access.
      </p>
      <Link
        href={ADMIN_ROUTES.DASHBOARD}
        className="inline-block text-sm font-semibold text-primary hover:underline"
      >
        ← Back to Dashboard
      </Link>
    </div>
  );
}
