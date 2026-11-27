"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { ADMIN_ROUTES } from "@/constants/routes";
import { Notification } from "@/components/ui";
import { ArticleForm } from "./ArticleForm";
import { ArticleHistory } from "./ArticleHistory";
import { ArticleStateActions } from "./ArticleStateActions";
import { ArticleStatusBadge } from "./ArticleStatusBadge";
import type { CmsArticleDetail } from "../types";

export interface ArticleWorkspaceProps {
  /** null when creating a new article. */
  article: CmsArticleDetail | null;
  /** For a new article: whether this account is the Admin. */
  canSetLeadStory: boolean;
}

/** The article editor page: header with status and workflow buttons, the form, and history. */
export const ArticleWorkspace: React.FC<ArticleWorkspaceProps> = ({ article, canSetLeadStory }) => {
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const handleSaved = useCallback(() => setSaved(true), []);
  const handleDirtyChange = useCallback((isDirty: boolean) => {
    setDirty(isDirty);
    if (isDirty) setSaved(false); // editing again hides the old "saved" note
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={ADMIN_ROUTES.ARTICLES} className="text-xs text-muted-foreground hover:text-foreground">
            ← Back to Articles
          </Link>
          <span className="text-muted-foreground">•</span>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {article ? "Edit Article" : "Create New Article"}
          </h2>
          <ArticleStatusBadge status={article?.status ?? "draft"} />
          {article?.isLeadStory && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              ★ Lead Story
            </span>
          )}
        </div>

        {article && (
          <ArticleStateActions
            key={`${article.status}-${article.updatedAt}`}
            articleId={article.id}
            allowedActions={article.allowedActions}
            canDelete={article.canDelete}
            hasUnsavedChanges={dirty}
          />
        )}
      </div>

      {saved && (
        <Notification variant="success" message="Changes saved." onClose={() => setSaved(false)} />
      )}

      {article?.status === "rejected" && article.rejectionReason && (
        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            Sent back by the Admin
          </p>
          <p className="mt-1 text-sm text-foreground whitespace-pre-line">{article.rejectionReason}</p>
        </div>
      )}

      {article && !article.canEdit && (
        <div className="rounded-lg border border-border bg-secondary/50 p-3 text-sm text-muted-foreground">
          {article.status === "pending"
            ? "This article is waiting for the Admin's review, so it can't be edited right now."
            : `This article is ${article.status}. Ask the Admin if it needs changes.`}
        </div>
      )}

      {article?.status === "published" && (
        <p className="text-xs text-muted-foreground">
          Live at{" "}
          <Link href={`/article/${article.slug}`} target="_blank" className="font-mono text-primary hover:underline">
            /article/{article.slug}
          </Link>
        </p>
      )}

      <ArticleForm
        // Re-create the form when the saved version changes, so it shows the latest values.
        key={article ? `${article.id}-${article.updatedAt}` : "new"}
        initialData={
          article
            ? {
                id: article.id,
                title: article.title,
                slug: article.slug,
                summary: article.summary,
                content: article.content,
                categoryId: article.categorySlug,
                photographerName: article.photographerName ?? "",
                photographerCredit: article.photographerCredit ?? "",
                bodyPhoto: article.bodyPhoto
                  ? {
                      objectKey: article.bodyPhoto.objectKey,
                      caption: article.bodyPhoto.caption,
                      altText: article.bodyPhoto.altText,
                    }
                  : null,
                coverPhoto: article.coverPhoto,
                status: article.status,
                isLeadStory: article.isLeadStory,
              }
            : undefined
        }
        canEdit={article ? article.canEdit : true}
        canChangeSlug={article ? article.canChangeSlug : true}
        canSetLeadStory={article ? article.canSetLeadStory : canSetLeadStory}
        onDirtyChange={handleDirtyChange}
        onSaved={handleSaved}
      />

      {article && <ArticleHistory events={article.history} />}
    </div>
  );
};
