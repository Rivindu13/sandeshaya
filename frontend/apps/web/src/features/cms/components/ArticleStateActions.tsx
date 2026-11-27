"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Dialog, Notification, Textarea } from "@/components/ui";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { WorkflowAction } from "../types";
import { deleteArticle, transitionArticleState } from "../actions/cmsActions";

export interface ArticleStateActionsProps {
  articleId: string;
  /** From the backend: only actions this account may take right now. */
  allowedActions: WorkflowAction[];
  canDelete?: boolean;
  /** Disable the buttons while the form has unsaved changes. */
  hasUnsavedChanges?: boolean;
}

const BUTTONS: Record<
  WorkflowAction,
  { label: string; variant: "primary" | "outline" | "danger"; done: string }
> = {
  submit: { label: "Submit for Review", variant: "outline", done: "Sent to the Admin for review." },
  approve: { label: "Approve Article", variant: "primary", done: "Article approved." },
  publish: { label: "Publish to Public Site", variant: "primary", done: "Article published." },
  reject: { label: "Send Back to Editor", variant: "danger", done: "Article sent back to the Editor." },
  archive: { label: "Archive (Unpublish)", variant: "outline", done: "Article archived and removed from the site." },
};
const ORDER: WorkflowAction[] = ["submit", "approve", "publish", "reject", "archive"];

export const ArticleStateActions: React.FC<ArticleStateActionsProps> = ({
  articleId,
  allowedActions,
  canDelete = false,
  hasUnsavedChanges = false,
}) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reason, setReason] = useState("");

  const run = (action: WorkflowAction, rejectReason?: string) => {
    setMessage(null);
    startTransition(async () => {
      const res = await transitionArticleState({ articleId, action, reason: rejectReason });
      if (res.success) {
        setMessage({ type: "success", text: BUTTONS[action].done });
        setRejectOpen(false);
        setReason("");
        router.refresh();
      } else {
        setMessage({ type: "error", text: res.error || "That didn't work. Please try again." });
      }
    });
  };

  const remove = () => {
    startTransition(async () => {
      const res = await deleteArticle({ articleId });
      if (res.success) {
        router.push(ADMIN_ROUTES.ARTICLES);
        router.refresh();
      } else {
        setDeleteOpen(false);
        setMessage({ type: "error", text: res.error || "Could not delete the article." });
      }
    });
  };

  const visible = ORDER.filter((action) => allowedActions.includes(action));

  return (
    <div className="flex flex-col items-start sm:items-end gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {visible.map((action) => (
          <Button
            key={action}
            size="sm"
            variant={BUTTONS[action].variant}
            isLoading={isPending}
            disabled={hasUnsavedChanges}
            onClick={() => (action === "reject" ? setRejectOpen(true) : run(action))}
          >
            {BUTTONS[action].label}
          </Button>
        ))}
        {canDelete && (
          <Button size="sm" variant="ghost" disabled={isPending} onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        )}
      </div>

      {hasUnsavedChanges && visible.length > 0 && (
        <p className="text-xs text-muted-foreground">Save your changes first.</p>
      )}
      {message && (
        <Notification variant={message.type} message={message.text} onClose={() => setMessage(null)} />
      )}

      <Dialog
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Send back to the Editor"
        description="Tell the Editor what needs to change. They'll see this note on the article."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("reject", reason);
          }}
          className="space-y-4"
        >
          <Textarea
            id="reject-reason"
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            required
            minLength={3}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" isLoading={isPending}>
              Send back
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete this article?"
        description="This can't be undone. It has never been published, so no public link is affected."
      >
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" isLoading={isPending} onClick={remove}>
            Delete article
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
