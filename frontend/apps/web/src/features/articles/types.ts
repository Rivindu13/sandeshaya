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
  /** Processed cover photo, e.g. /media/<id>/article.webp. */
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
}

export interface ArticleDetail extends ArticleListItem {
  content: string | Record<string, unknown>;
  topicTags?: string[];
  /** Photo shown after the body. */
  bodyPhoto?: {
    url: string;
    /** Watermarked copy readers may download. */
    downloadUrl: string;
    caption: string | null;
    altText: string;
  } | null;
}
