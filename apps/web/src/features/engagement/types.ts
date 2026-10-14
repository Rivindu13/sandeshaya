export interface Comment {
  id: string;
  articleId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface LikeState {
  liked: boolean;
  count: number;
}
