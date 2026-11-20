export type ArticleStatus = "draft" | "pending" | "approved" | "published" | "rejected";

/** Photo placed after the article body. */
export interface ArticleBodyPhoto {
  /** Storage key returned by the upload action. */
  objectKey: string;
  caption: string;
  /** Description read out by screen readers. */
  altText: string;
}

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
  bodyPhoto?: ArticleBodyPhoto | null;
  status: ArticleStatus;
  isLeadStory: boolean;
}

export interface CmsStats {
  totalArticles: number;
  publishedCount: number;
  pendingReviewCount: number;
  draftsCount: number;
}
