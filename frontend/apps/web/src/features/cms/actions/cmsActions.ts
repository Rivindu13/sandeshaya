"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";
import { requireAuth, requirePermission } from "@/lib/auth";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ROLES } from "@/constants/roles";

const saveArticleSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters"),
  slug: z.string().min(3),
  summary: z.string().min(10),
  categoryId: z.string().min(1),
  content: z.string().min(10),
  photographerName: z.string().optional(),
  photographerCredit: z.string().optional(),
  // Photo shown after the article body; only the uploaded object's key is stored.
  bodyPhoto: z
    .object({
      // Must be a key issued by requestUploadUrl: "uploads/<name>", no sub-paths.
      objectKey: z.string().regex(/^uploads\/[^/\\]+$/, "Invalid photo reference"),
      caption: z.string().max(300).default(""),
      altText: z.string().trim().min(1, "Please describe the photo").max(300),
    })
    .nullable()
    .optional(),
  isLeadStory: z.boolean().default(false),
});

export const saveArticleDraft = createSafeAction(saveArticleSchema, async (input) => {
  const session = await requirePermission(EDITOR_PERMISSIONS.ARTICLES_WRITE);

  return {
    id: input.id || "art-" + Date.now(),
    status: "draft",
    savedBy: session.user.id,
    updatedAt: new Date().toISOString(),
  };
});

const transitionArticleSchema = z.object({
  articleId: z.string().min(1),
  action: z.enum(["submit", "approve", "publish", "reject"]),
  reason: z.string().optional(),
});

export const transitionArticleState = createSafeAction(
  transitionArticleSchema,
  async ({ articleId, action }) => {
    const session = await requireAuth();

    // Editors need the Admin's permission to submit drafts for review.
    if (action === "submit") {
      await requirePermission(EDITOR_PERMISSIONS.ARTICLES_SUBMIT);
    }

    // Enforce role authorization per editorial integrity rules:
    // Only Admin can approve or publish
    if (
      (action === "approve" || action === "publish") &&
      session.user.role !== ROLES.ADMIN
    ) {
      throw new Error("Only Administrators can approve or publish articles.");
    }

    const nextStatus = {
      submit: "pending",
      approve: "approved",
      publish: "published",
      reject: "rejected",
    }[action];

    return {
      articleId,
      status: nextStatus,
      updatedBy: session.user.id,
    };
  }
);
