// Server-side only.
import { apiFetch } from "@/lib/api-client";
import { getReaderId, readerHeaders } from "@/lib/reader";
import type { Comment } from "../types";

const enc = encodeURIComponent;

/** Has this browser liked the article, and the current total. */
export async function getLikeState(
  slug: string,
  fallbackCount: number
): Promise<{ liked: boolean; likeCount: number }> {
  const reader = await getReaderId();
  if (!reader) return { liked: false, likeCount: fallbackCount };
  try {
    return await apiFetch(`/api/v1/articles/${enc(slug)}/like`, {
      headers: await readerHeaders(reader),
    });
  } catch (error) {
    console.error("[engagement] like state failed:", error);
    return { liked: false, likeCount: fallbackCount };
  }
}

/** Approved comments, oldest first. Empty (not an error page) if the backend is down. */
export async function getApprovedComments(slug: string): Promise<Comment[]> {
  try {
    return await apiFetch<Comment[]>(`/api/v1/articles/${enc(slug)}/comments`);
  } catch (error) {
    console.error("[engagement] comments failed:", error);
    return [];
  }
}
