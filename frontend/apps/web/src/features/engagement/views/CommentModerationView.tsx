import React from "react";
import { requirePermission } from "@/lib/auth";
import { apiFetch } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { CommentModerationClient } from "../components/CommentModerationClient";
import type { CmsComment, CommentStats } from "../types";

export type ModerationTab = "pending" | "approved" | "rejected";

/** The page is wrapped in an AccessGate for "comments.moderate"; this checks again. */
export async function CommentModerationView({ tab }: { tab: ModerationTab }) {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.COMMENTS_MODERATE);
  const [comments, stats] = await Promise.all([
    apiFetch<CmsComment[]>(`/api/v1/cms/comments?status=${tab}`, { token }),
    apiFetch<CommentStats>("/api/v1/cms/comments/stats", { token }),
  ]);

  return <CommentModerationClient key={tab} tab={tab} initialComments={comments} stats={stats} />;
}
