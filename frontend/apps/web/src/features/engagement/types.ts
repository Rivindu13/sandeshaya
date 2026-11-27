/** An approved reader comment, as shown on the article page. */
export interface Comment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface LikeState {
  liked: boolean;
  count: number;
}

/** A comment in the CMS moderation queue. */
export interface CmsComment extends Comment {
  authorEmail: string;
  status: "pending" | "approved" | "rejected";
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  moderatedBy: string | null;
  moderatedAt: string | null;
}

export interface CommentStats {
  pending: number;
  approved: number;
  rejected: number;
}
