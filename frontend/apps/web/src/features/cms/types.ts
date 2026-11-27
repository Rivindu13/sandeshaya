export type ArticleStatus =
  | "draft"
  | "pending"
  | "approved"
  | "published"
  | "rejected"
  | "archived";

export type WorkflowAction = "submit" | "approve" | "reject" | "publish" | "archive";

/** Photo placed after the article body. */
export interface ArticleBodyPhoto {
  /** Storage key returned by the upload action. */
  objectKey: string;
  caption: string;
  /** Description read out by screen readers. */
  altText: string;
}

/** Cover photo: shown on cards, the homepage lead and the top of the article. */
export interface ArticleCoverPhoto {
  objectKey: string;
  altText: string;
  url?: string | null;
}

/** What the editor form edits (also used to pre-fill it). */
export interface ArticleDraft {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  /** Category slug, e.g. "politics". */
  categoryId: string;
  content: string;
  photographerName?: string;
  photographerCredit?: string;
  bodyPhoto?: ArticleBodyPhoto | null;
  coverPhoto?: ArticleCoverPhoto | null;
  status: ArticleStatus;
  isLeadStory: boolean;
}

export interface ArticleHistoryEvent {
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
  userName: string | null;
  createdAt: string;
}

/** GET /api/v1/cms/articles/{id}: the article plus what you may do with it. */
export interface CmsArticleDetail {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  categorySlug: string;
  authorId: string;
  authorName: string;
  photographerName: string | null;
  photographerCredit: string | null;
  bodyPhoto: ArticleBodyPhoto | null;
  coverPhoto: ArticleCoverPhoto | null;
  status: ArticleStatus;
  rejectionReason: string | null;
  isLeadStory: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  canEdit: boolean;
  canDelete: boolean;
  canChangeSlug: boolean;
  canSetLeadStory: boolean;
  allowedActions: WorkflowAction[];
  history: ArticleHistoryEvent[];
}

export interface CmsStats {
  totalArticles: number;
  publishedCount: number;
  pendingReviewCount: number;
  draftsCount: number;
  approvedCount: number;
  rejectedCount: number;
  archivedCount: number;
}
