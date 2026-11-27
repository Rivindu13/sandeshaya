// Server-side only. The backend decides which articles each account may see
// (the Admin sees all; an Editor sees only their own).
import { ApiError, apiFetch, toQuery } from "@/lib/api-client";
import type { ArticleStatus, CmsArticleDetail, CmsStats } from "../types";

export interface CmsArticleListItem {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
  authorName: string;
  status: ArticleStatus;
  isLeadStory?: boolean;
  publishedAt?: string | null;
  updatedAt: string;
}

export async function getCmsDashboardStats(token: string): Promise<CmsStats> {
  return apiFetch<CmsStats>("/api/v1/cms/articles/stats", { token });
}

export async function getCmsArticles(
  token: string,
  options: { status?: ArticleStatus; limit?: number } = {}
): Promise<CmsArticleListItem[]> {
  return apiFetch<CmsArticleListItem[]>(`/api/v1/cms/articles${toQuery(options)}`, { token });
}

/** One article for the editor, or null if it doesn't exist (or isn't yours). */
export async function getCmsArticle(token: string, id: string): Promise<CmsArticleDetail | null> {
  try {
    return await apiFetch<CmsArticleDetail>(`/api/v1/cms/articles/${encodeURIComponent(id)}`, {
      token,
    });
  } catch (error) {
    // 404 = missing or someone else's; 422 = not a valid id.
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) return null;
    throw error;
  }
}
