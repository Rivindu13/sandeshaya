import React from "react";
import type { ArticleHistoryEvent } from "../types";

const LABELS: Record<string, string> = {
  created: "Created the draft",
  edited: "Edited",
  submit: "Submitted for review",
  approve: "Approved",
  reject: "Sent back to the Editor",
  publish: "Published",
  archive: "Archived (removed from the site)",
  lead_set: "Made it the lead story",
  lead_cleared: "Removed it as lead story",
};

/** Who did what to this article, newest first (the editorial audit trail). */
export const ArticleHistory: React.FC<{ events: ArticleHistoryEvent[] }> = ({ events }) => {
  if (events.length === 0) return null;

  return (
    <section className="rounded-lg border border-border bg-card p-4" aria-labelledby="article-history">
      <h3 id="article-history" className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
        History
      </h3>
      <ol className="space-y-2 text-sm">
        {events.map((event, i) => (
          <li key={`${event.createdAt}-${i}`} className="flex flex-wrap gap-x-2 text-muted-foreground">
            <time dateTime={event.createdAt} className="font-mono text-xs pt-0.5">
              {new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Colombo",
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(event.createdAt))}
            </time>
            <span className="text-foreground font-medium">{LABELS[event.action] ?? event.action}</span>
            {event.userName && <span>by {event.userName}</span>}
            {event.note && <span className="w-full pl-4 italic">“{event.note}”</span>}
          </li>
        ))}
      </ol>
    </section>
  );
};
