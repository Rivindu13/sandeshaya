"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";
import { recordArticleView } from "@/features/articles/queries/articleQueries";

/**
 * Counts one view of an article. Called from the reader's browser when an
 * article page opens (not when a link is merely preloaded), so each visit to
 * the page counts once.
 */
export const recordView = createSafeAction(
  z.object({ articleSlug: z.string().min(1).max(200) }),
  async ({ articleSlug }) => {
    const viewCount = recordArticleView(articleSlug);
    if (viewCount === null) throw new Error("Article not found");
    return { articleSlug, viewCount };
  }
);

const submitCommentSchema = z.object({
  articleSlug: z.string().min(1),
  authorName: z.string().min(2, "Name must be at least 2 characters"),
  authorEmail: z.string().email("Please provide a valid email"),
  content: z.string().min(5, "Comment must be at least 5 characters"),
});

export const submitComment = createSafeAction(submitCommentSchema, async (input) => {
  // In production: sanitizes input, inserts to comments table with status 'pending'
  return {
    id: "cmt-" + Date.now(),
    articleSlug: input.articleSlug,
    authorName: input.authorName,
    content: input.content,
    status: "pending",
    message: "ඔබගේ අදහස සාර්ථකව යොමු විය. සංස්කාරක අනුමැතියෙන් පසු එය ප්‍රදර්ශනය කෙරේ.",
  };
});

const toggleLikeSchema = z.object({
  articleSlug: z.string().min(1),
  increment: z.boolean(),
});

export const toggleArticleLike = createSafeAction(
  toggleLikeSchema,
  async ({ articleSlug, increment }) => {
    return {
      articleSlug,
      delta: increment ? 1 : -1,
    };
  }
);
