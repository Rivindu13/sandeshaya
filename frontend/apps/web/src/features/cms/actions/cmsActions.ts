"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requireAuth, requirePermission } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ADMIN_ROUTES } from "@/constants/routes";
import type { CmsArticleDetail } from "../types";

/*
 * CMS article actions. The backend enforces every workflow rule (who may
 * edit, submit, approve, publish, archive, choose the lead story); these
 * actions validate input early and pass the backend's reasons back.
 */

async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new Error(userMessage(error));
  }
}

function refreshCmsPages(id?: string) {
  revalidatePath(ADMIN_ROUTES.DASHBOARD);
  revalidatePath(ADMIN_ROUTES.ARTICLES);
  if (id) revalidatePath(ADMIN_ROUTES.ARTICLE_EDIT(id));
}

const saveArticleSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(250),
  // Optional: the backend makes one from the title (or a random one) if empty.
  slug: z
    .string()
    .trim()
    .max(240)
    .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use only lowercase English letters, numbers and hyphens")
    .optional(),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters").max(500),
  categoryId: z.string().min(1, "Please choose a category"),
  content: z.string().trim().min(10, "The article body must be at least 10 characters"),
  photographerName: z.string().max(150).optional(),
  photographerCredit: z.string().max(150).optional(),
  // Photo shown after the article body; only the uploaded object's key is stored.
  bodyPhoto: z
    .object({
      // Must be a photo uploaded through the media library: "uploads/<id>".
      objectKey: z.string().regex(/^uploads\/[^/\\]+$/, "Invalid photo reference"),
      caption: z.string().max(300).default(""),
      altText: z.string().trim().min(1, "Please describe the photo").max(300),
    })
    .nullable()
    .optional(),
  coverPhoto: z
    .object({
      objectKey: z.string().regex(/^uploads\/[^/\\]+$/, "Invalid photo reference"),
      altText: z.string().trim().min(1, "Please describe the cover photo").max(300),
    })
    .nullable()
    .optional(),
  isLeadStory: z.boolean().optional(),
});

/** Create a new draft, or save changes to an existing article. */
export const saveArticleDraft = createSafeAction(saveArticleSchema, async (input) => {
  const { token } = await requirePermission(EDITOR_PERMISSIONS.ARTICLES_WRITE);
  const { id, categoryId, ...fields } = input;
  const body = { ...fields, slug: fields.slug || null, categorySlug: categoryId };

  const article = await call(() =>
    id
      ? apiFetch<CmsArticleDetail>(`/api/v1/cms/articles/${encodeURIComponent(id)}`, {
          method: "PATCH",
          token,
          json: body,
        })
      : apiFetch<CmsArticleDetail>("/api/v1/cms/articles", { method: "POST", token, json: body })
  );
  refreshCmsPages(article.id);
  if (article.status === "published") revalidatePath("/", "layout");
  return article;
});

const transitionArticleSchema = z.object({
  articleId: z.string().min(1),
  action: z.enum(["submit", "approve", "publish", "reject", "archive"]),
  reason: z.string().max(1000).optional(),
});

/** Move an article through the workflow (submit, approve, reject, publish, archive). */
export const transitionArticleState = createSafeAction(
  transitionArticleSchema,
  async ({ articleId, action, reason }) => {
    const { token } = await requireAuth();
    const article = await call(() =>
      apiFetch<CmsArticleDetail>(
        `/api/v1/cms/articles/${encodeURIComponent(articleId)}/transition`,
        { method: "POST", token, json: { action, reason: reason || null } }
      )
    );
    refreshCmsPages(articleId);
    if (action === "publish" || action === "archive") revalidatePath("/", "layout");
    return article;
  }
);

/** Delete an article that was never published. */
export const deleteArticle = createSafeAction(
  z.object({ articleId: z.string().min(1) }),
  async ({ articleId }) => {
    const { token } = await requireAuth();
    await call(() =>
      apiFetch<void>(`/api/v1/cms/articles/${encodeURIComponent(articleId)}`, {
        method: "DELETE",
        token,
      })
    );
    refreshCmsPages();
    return { articleId };
  }
);
