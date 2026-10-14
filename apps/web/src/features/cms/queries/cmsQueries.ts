import { CmsStats, ArticleStatus } from "../types";

export interface CmsArticleListItem {
  id: string;
  title: string;
  slug: string;
  categoryName: string;
  authorName: string;
  status: ArticleStatus;
  updatedAt: string;
}

export async function getCmsDashboardStats(): Promise<CmsStats> {
  return {
    totalArticles: 24,
    publishedCount: 18,
    pendingReviewCount: 4,
    draftsCount: 2,
  };
}

export async function getCmsArticles(): Promise<CmsArticleListItem[]> {
  return [
    {
      id: "art-01",
      title: "ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි",
      slug: "parliament-passes-digital-media-act",
      categoryName: "දේශපාලන",
      authorName: "කසුන් පෙරේරා",
      status: "published",
      updatedAt: "2026-10-14T10:00:00.000Z",
    },
    {
      id: "art-02",
      title: "ශ්‍රී ලංකාවේ අපනයන ආදායම සියයට 8කින් ඉහළ ගිය බව මහ බැංකුව පවසයි",
      slug: "central-bank-reports-export-revenue-growth",
      categoryName: "ආර්ථික",
      authorName: "නිලන්ති ද සිල්වා",
      status: "published",
      updatedAt: "2026-10-14T07:30:00.000Z",
    },
    {
      id: "art-06",
      title: "නව අධිවේගී මාර්ග සංවර්ධන ව්‍යාපෘතියක් පිළිබඳ යෝජනාව",
      slug: "new-highway-development-proposal",
      categoryName: "ආර්ථික",
      authorName: "සුපුන් දිසානායක",
      status: "pending",
      updatedAt: "2026-10-14T05:00:00.000Z",
    },
  ];
}
