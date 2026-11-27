"use server";

import { z } from "zod";
import { createSafeAction } from "@/lib/safe-action";
import { ApiError, apiFetch, userMessage } from "@/lib/api-client";
import { ensureReaderId, readerHeaders } from "@/lib/reader";

/*
 * Reader actions (no sign-in). Each sends the browser's anonymous reader id
 * so the backend can count one like per browser, count a view once per
 * 30 minutes, and limit comment spam.
 */

const slugField = z.string().min(1).max(240);

async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      throw new Error("ඔබ ඉතා ඉක්මනින් උත්සාහ කරයි. කරුණාකර මිනිත්තු කිහිපයකින් නැවත උත්සාහ කරන්න. (Too many attempts, please wait a few minutes.)");
    }
    throw new Error(userMessage(error));
  }
}

/** Count one view. Called from the browser when an article page opens. */
export const recordView = createSafeAction(z.object({ articleSlug: slugField }), async ({ articleSlug }) => {
  const reader = await ensureReaderId();
  const result = await call(async () =>
    apiFetch<{ viewCount: number; counted: boolean }>(
      `/api/v1/articles/${encodeURIComponent(articleSlug)}/view`,
      { method: "POST", headers: await readerHeaders(reader) }
    )
  );
  return { articleSlug, viewCount: result.viewCount, counted: result.counted };
});

/** Like or unlike (one like per browser). Returns the confirmed state. */
export const setArticleLike = createSafeAction(
  z.object({ articleSlug: slugField, liked: z.boolean() }),
  async ({ articleSlug, liked }) => {
    const reader = await ensureReaderId();
    return call(async () =>
      apiFetch<{ liked: boolean; likeCount: number }>(
        `/api/v1/articles/${encodeURIComponent(articleSlug)}/like`,
        { method: "PUT", json: { liked }, headers: await readerHeaders(reader) }
      )
    );
  }
);

const submitCommentSchema = z.object({
  articleSlug: slugField,
  authorName: z.string().trim().min(2, "කරුණාකර ඔබගේ නම ඇතුළත් කරන්න (Please enter your name)").max(80),
  authorEmail: z.string().trim().email("වලංගු විද්‍යුත් ලිපිනයක් ඇතුළත් කරන්න (Please enter a valid email)"),
  content: z
    .string()
    .trim()
    .min(5, "අදහස අවම වශයෙන් අකුරු 5ක් විය යුතුය (At least 5 characters)")
    .max(2000, "අදහස අකුරු 2000කට වඩා දිගු විය නොහැක (At most 2000 characters)"),
  /** Hidden "website" field: people leave it empty, spam bots fill it in. */
  website: z.string().max(200).optional(),
});

/** Send a comment for moderation. It appears once an editor approves it. */
export const submitComment = createSafeAction(submitCommentSchema, async ({ articleSlug, ...comment }) => {
  const reader = await ensureReaderId();
  return call(async () =>
    apiFetch<{ status: "pending"; message: string }>(
      `/api/v1/articles/${encodeURIComponent(articleSlug)}/comments`,
      { method: "POST", json: comment, headers: await readerHeaders(reader) }
    )
  );
});
