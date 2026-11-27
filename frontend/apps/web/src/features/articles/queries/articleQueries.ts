/**
 * Public article data, read from the FastAPI backend (backend/app/api/v1/public.py).
 *
 * Lists degrade gracefully: if the backend is down they return [] (and the
 * lead story returns null) so the page still renders with empty states.
 * A single article returns null only when it truly doesn't exist (404);
 * other failures are thrown so the error page can offer "Try again"
 * instead of a misleading "not found".
 */
import { cache } from "react";
import { ApiError, apiFetch, toQuery } from "@/lib/api-client";
import { ArticleDetail, ArticleListItem } from "../types";

const enc = encodeURIComponent;

async function listOrEmpty(path: string): Promise<ArticleListItem[]> {
  try {
    return await apiFetch<ArticleListItem[]>(path);
  } catch (error) {
    console.error("[articles] list request failed:", error);
    return [];
  }
}

/** The homepage lead story (or the newest article), or null if there are none. */
export async function getLeadArticle(): Promise<ArticleListItem | null> {
  try {
    return await apiFetch<ArticleListItem>("/api/v1/articles/lead");
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      console.error("[articles] lead story request failed:", error);
    }
    return null;
  }
}

/** Newest published articles first. */
export async function getRecentArticles(limit: number = 6): Promise<ArticleListItem[]> {
  return listOrEmpty(`/api/v1/articles${toQuery({ limit })}`);
}

/** Newest published articles in one category. */
export async function getArticlesByCategory(
  categorySlug: string,
  limit: number = 50
): Promise<ArticleListItem[]> {
  return listOrEmpty(`/api/v1/articles${toQuery({ category: categorySlug, limit })}`);
}

/** The articles with the most views, most viewed first (used by "වැඩිම පිරිසක් කියවූ"). */
export async function getMostReadArticles(limit: number = 5): Promise<ArticleListItem[]> {
  return listOrEmpty(`/api/v1/articles/most-read${toQuery({ limit })}`);
}

export async function searchArticles(query: string): Promise<ArticleListItem[]> {
  const q = query.trim();
  if (!q) return [];
  return listOrEmpty(`/api/v1/articles/search${toQuery({ q: q.slice(0, 100) })}`);
}

/** One article. Cached per request, so the page and its metadata share one API call. */
export const getArticleBySlug = cache(async (slug: string): Promise<ArticleDetail | null> => {
  try {
    const article = await apiFetch<ArticleDetail>(`/api/v1/articles/${enc(slug)}`);
    return {
      ...article,
      // Tags aren't stored yet; derive simple ones from the category.
      topicTags: article.topicTags ?? ["ශ්‍රී ලංකා", article.category.nameSinhala, "ජාතික පුවත්"],
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

// Views, likes and comments: see features/engagement.
