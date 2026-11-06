export type ArticleStatus = "draft" | "pending" | "approved" | "published" | "rejected";

export interface ArticleDraft {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  categoryId: string;
  content: string;
  authorId: string;
  photographerName?: string;
  photographerCredit?: string;
  status: ArticleStatus;
  isLeadStory: boolean;
}

export interface CmsStats {
  totalArticles: number;
  publishedCount: number;
  pendingReviewCount: number;
  draftsCount: number;
}
