import React from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { apiFetch, toQuery } from "@/lib/api-client";
import { ADMIN_ROUTES } from "@/constants/routes";
import { EmptyState } from "@/components/ui";

export interface ActivityEntry {
  id: string;
  at: string;
  area: string;
  action: string;
  userName: string | null;
  entityId: string | null;
  subject: string | null;
  details: Record<string, unknown>;
}

export const AREAS = [
  { id: "", label: "Everything" },
  { id: "article", label: "Articles" },
  { id: "auth", label: "Sign-ins" },
  { id: "user", label: "Accounts" },
  { id: "media", label: "Photos" },
  { id: "ticker", label: "Ticker" },
  { id: "comment", label: "Comments" },
  { id: "ad", label: "Ads" },
] as const;

const LABELS: Record<string, string> = {
  "article.created": "Created an article",
  "article.edited": "Edited an article",
  "article.submit": "Submitted for review",
  "article.approve": "Approved an article",
  "article.reject": "Sent an article back",
  "article.publish": "Published an article",
  "article.archive": "Archived an article",
  "article.lead_set": "Set the lead story",
  "article.lead_cleared": "Removed the lead story",
  "auth.login": "Signed in",
  "auth.password_set": "Set a new password",
  "user.create": "Created an Editor account",
  "user.update": "Changed an Editor account",
  "user.update_own": "Changed own profile",
  "user.delete": "Deleted an Editor account",
  "user.deactivate": "Deactivated an Editor account",
  "media.upload": "Uploaded a photo",
  "media.delete": "Deleted a photo",
  "ticker.create": "Added a ticker alert",
  "ticker.update": "Changed a ticker alert",
  "ticker.pause": "Paused a ticker alert",
  "ticker.resume": "Resumed a ticker alert",
  "ticker.delete": "Removed a ticker alert",
  "comment.approve": "Approved a comment",
  "comment.reject": "Rejected a comment",
  "comment.delete": "Deleted a comment",
  "ad.create": "Added an ad campaign",
  "ad.update": "Changed an ad campaign",
  "ad.pause": "Paused an ad campaign",
  "ad.resume": "Resumed an ad campaign",
  "ad.delete": "Removed an ad campaign",
};

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "medium" }).format(
    new Date(iso)
  );

/** A short readable line from an entry's details. */
function describe(entry: ActivityEntry): string | null {
  const d = entry.details;
  if (entry.action === "user.update" && d.changes && typeof d.changes === "object") {
    return Object.entries(d.changes as Record<string, { from: unknown; to: unknown }>)
      .map(([field, c]) => `${field}: ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`)
      .join("; ");
  }
  if (entry.area === "article" && (d.from || d.to)) {
    return [d.from && d.to && d.from !== d.to ? `${d.from} → ${d.to}` : null, d.note ? `“${d.note}”` : null]
      .filter(Boolean)
      .join(" · ") || null;
  }
  if (entry.area === "ad" && d.slot) return `placement: ${d.slot}`;
  if (entry.area === "ticker" && d.priority) return `priority: ${d.priority}`;
  return null;
}

/** Admin only (the page also has an AccessGate). */
export async function ActivityLogView({ area, before }: { area: string; before?: string }) {
  const { token } = await requireAdmin();
  const entries = await apiFetch<ActivityEntry[]>(
    `/api/v1/admin/audit${toQuery({ area: area || undefined, before, limit: 100 })}`,
    { token }
  );
  const older = entries.length === 100 ? entries[entries.length - 1].at : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Activity Log (ක්‍රියාකාරකම් ලොගය)</h2>
        <p className="text-sm text-muted-foreground">
          Who did what in the CMS, newest first. Entries can&apos;t be edited or removed. Only the Admin can
          see this page.
        </p>
      </div>

      <nav className="flex flex-wrap gap-1.5" aria-label="Filter activity">
        {AREAS.map((a) => (
          <Link
            key={a.id || "all"}
            href={`${ADMIN_ROUTES.ACTIVITY}${toQuery({ area: a.id || undefined })}`}
            aria-current={area === a.id ? "page" : undefined}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              area === a.id
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {a.label}
          </Link>
        ))}
      </nav>

      {entries.length === 0 ? (
        <EmptyState title="No activity yet" description="Changes made in the CMS will be listed here." />
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">When (Asia/Colombo)</th>
                  <th className="px-4 py-3">Who</th>
                  <th className="px-4 py-3">What</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((e) => (
                  <tr key={e.id} data-testid="activity-row" className="align-top">
                    <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap font-mono">
                      {formatTime(e.at)}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-semibold text-foreground whitespace-nowrap">
                      {e.userName ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      <div className="font-semibold text-foreground">{LABELS[e.action] ?? e.action}</div>
                      {e.subject && <div className="text-muted-foreground truncate max-w-sm">{e.subject}</div>}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground break-words max-w-md">
                      {describe(e)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {older && (
        <Link
          href={`${ADMIN_ROUTES.ACTIVITY}${toQuery({ area: area || undefined, before: older })}`}
          className="inline-block text-sm font-semibold text-primary hover:underline"
        >
          Show older activity →
        </Link>
      )}
    </div>
  );
}
