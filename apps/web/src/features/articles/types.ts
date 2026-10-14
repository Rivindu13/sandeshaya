export interface ArticleAuthor {
  id: string;
  name: string;
  role?: string;
}

export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
  nameSinhala: string;
}

export interface ArticleListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: ArticleCategory;
  author: ArticleAuthor;
  photographerCredit?: string | null;
  coverImageUrl?: string | null;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
}

export interface ArticleDetail extends ArticleListItem {
  content: string | Record<string, unknown>;
  topicTags?: string[];
}
