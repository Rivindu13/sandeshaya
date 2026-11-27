"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { Badge, Button, EmptyState, Notification } from "@/components/ui";
import { ADMIN_ROUTES } from "@/constants/routes";
import { deleteComment, moderateComment } from "../actions/moderationActions";
import type { CmsComment, CommentStats } from "../types";

export interface CommentModerationClientProps {
  tab: "pending" | "approved" | "rejected";
  initialComments: CmsComment[];
  stats: CommentStats;
}

const TABS = [
  { id: "pending", label: "Waiting for review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
] as const;

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

export const CommentModerationClient: React.FC<CommentModerationClientProps> = ({
  tab,
  initialComments,
  stats: initialStats,
}) => {
  const [comments, setComments] = useState(initialComments);
  const [stats, setStats] = useState(initialStats);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // A decided comment leaves this tab and moves to the other count.
  const moveOut = (comment: CmsComment, to?: keyof CommentStats) => {
    setComments((list) => list.filter((c) => c.id !== comment.id));
    setStats((s) => ({
      ...s,
      [comment.status]: Math.max(0, s[comment.status] - 1),
      ...(to ? { [to]: s[to] + 1 } : {}),
    }));
  };

  const decide = (comment: CmsComment, action: "approve" | "reject") => {
    setMessage(null);
    startTransition(async () => {
      const res = await moderateComment({ id: comment.id, action });
      if (res.success) {
        moveOut(comment, action === "approve" ? "approved" : "rejected");
        setMessage({
          type: "success",
          text: action === "approve" ? "Comment approved: it now shows on the article." : "Comment rejected.",
        });
      } else {
        setMessage({ type: "error", text: res.error || "Could not save the decision." });
      }
    });
  };

  const remove = (comment: CmsComment) => {
    setMessage(null);
    startTransition(async () => {
      const res = await deleteComment({ id: comment.id });
      setConfirmDeleteId(null);
      if (res.success) {
        moveOut(comment);
        setMessage({ type: "success", text: "Comment deleted." });
      } else {
        setMessage({ type: "error", text: res.error || "Could not delete the comment." });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Reader Comments (පාඨක අදහස්)
        </h2>
        <p className="text-sm text-muted-foreground">
          Readers&apos; comments appear on the site only after they are approved here. Writers&apos;
          email addresses are never shown publicly.
        </p>
      </div>

      <nav className="flex flex-wrap gap-1.5" aria-label="Comment status">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`${ADMIN_ROUTES.COMMENTS}?status=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === t.id
                ? "bg-primary text-primary-foreground shadow-xs"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {t.label} ({stats[t.id]})
          </Link>
        ))}
      </nav>

      {message && (
        <Notification variant={message.type} message={message.text} onClose={() => setMessage(null)} />
      )}

      {comments.length === 0 ? (
        <EmptyState
          title={tab === "pending" ? "Nothing waiting for review" : "No comments here"}
          description={
            tab === "pending"
              ? "New reader comments will appear here for approval."
              : "Comments you approve or reject will be listed here."
          }
        />
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-lg border border-border bg-card p-4 space-y-3"
              data-testid="moderation-item"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-foreground text-sm">{comment.authorName}</div>
                  <a href={`mailto:${comment.authorEmail}`} className="text-muted-foreground hover:underline">
                    {comment.authorEmail}
                  </a>
                </div>
                <div className="text-right text-muted-foreground space-y-0.5">
                  <div>{formatTime(comment.createdAt)}</div>
                  <Link href={`/article/${comment.articleSlug}`} target="_blank" className="text-primary hover:underline">
                    on “{comment.articleTitle}” ↗
                  </Link>
                </div>
              </div>

              {/* Plain text, exactly as the reader wrote it. */}
              <p className="text-sm text-foreground whitespace-pre-line break-words">{comment.content}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                <span className="text-[11px] text-muted-foreground">
                  {comment.moderatedBy && comment.moderatedAt && (
                    <>
                      <Badge variant={comment.status === "approved" ? "success" : "outline"}>
                        {comment.status}
                      </Badge>{" "}
                      by {comment.moderatedBy}, {formatTime(comment.moderatedAt)}
                    </>
                  )}
                </span>
                <div className="flex flex-wrap gap-2">
                  {comment.status !== "approved" && (
                    <Button size="sm" disabled={isPending} onClick={() => decide(comment, "approve")}>
                      Approve
                    </Button>
                  )}
                  {comment.status !== "rejected" && (
                    <Button size="sm" variant="outline" disabled={isPending} onClick={() => decide(comment, "reject")}>
                      Reject
                    </Button>
                  )}
                  {confirmDeleteId === comment.id ? (
                    <>
                      <Button size="sm" variant="danger" disabled={isPending} onClick={() => remove(comment)}>
                        Confirm delete
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteId(null)}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteId(comment.id)}>
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
