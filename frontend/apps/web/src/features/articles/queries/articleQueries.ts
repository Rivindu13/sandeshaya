import { ArticleDetail, ArticleListItem } from "../types";

// Seed/mock articles for clean initial scaffold when database is fresh
const SAMPLE_ARTICLES: ArticleListItem[] = [
  {
    id: "art-01",
    slug: "parliament-passes-digital-media-act",
    title: "ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි",
    summary:
      "ශ්‍රී ලංකාවේ ඩිජිටල් මාධ්‍ය ආචාරධර්ම සහ තොරතුරු තාක්ෂණික ආරක්ෂාව පිළිබඳ නව නීති රාමුව බහුතර ඡන්දයෙන් අද දින පාර්ලිමේන්තුවේදී සම්මත විය.",
    category: {
      id: "cat-01",
      slug: "politics",
      name: "Politics",
      nameSinhala: "දේශපාලන",
    },
    author: {
      id: "usr-01",
      name: "කසුන් පෙරේරා (දේශපාලන වාර්තාකරු)",
    },
    photographerCredit: "සන්දේශය ඡායාරූප අංශය",
    publishedAt: "2026-10-14T08:30:00.000Z",
    viewCount: 1420,
    likeCount: 88,
  },
  {
    id: "art-06",
    slug: "sri-lanka-signs-regional-trade-agreement",
    title: "කලාපීය වෙළඳ ගිවිසුමකට ශ්‍රී ලංකාව අත්සන් තබයි",
    summary:
      "දකුණු ආසියානු රටවල් අතර තීරුබදු අඩු කිරීම සහ ආයෝජන පහසුකම් වැඩි කිරීම අරමුණු කරගත් නව කලාපීය වෙළඳ ගිවිසුමකට ශ්‍රී ලංකාව අද අත්සන් තැබීය.",
    category: {
      id: "cat-05",
      slug: "world",
      name: "World",
      nameSinhala: "විදේශ",
    },
    author: {
      id: "usr-03",
      name: "රුවන් ගුණසේකර",
    },
    publishedAt: "2026-10-14T07:45:00.000Z",
    viewCount: 760,
    likeCount: 41,
  },
  {
    id: "art-07",
    slug: "colombo-international-film-festival-opens",
    title: "කොළඹ ජාත්‍යන්තර චිත්‍රපට උළෙල අද ඇරඹේ",
    summary:
      "රටවල් විස්සකට අධික සංඛ්‍යාවක චිත්‍රපට ප්‍රදර්ශනය කෙරෙන කොළඹ ජාත්‍යන්තර චිත්‍රපට උළෙල අද සවස නිල වශයෙන් ආරම්භ වන අතර, දේශීය නවක අධ්‍යක්ෂවරුන්ගේ නිර්මාණ සඳහා විශේෂ අංශයක් ද වෙන් කර ඇත.",
    category: {
      id: "cat-06",
      slug: "entertainment",
      name: "Entertainment",
      nameSinhala: "කලාව සහ සංස්කෘතිය",
    },
    author: {
      id: "usr-04",
      name: "දිල්හානි පෙරේරා",
    },
    publishedAt: "2026-10-14T06:00:00.000Z",
    viewCount: 470,
    likeCount: 29,
  },
  {
    id: "art-02",
    slug: "central-bank-reports-export-revenue-growth",
    title: "ශ්‍රී ලංකාවේ අපනයන ආදායම සියයට 8කින් ඉහළ ගිය බව මහ බැංකුව පවසයි",
    summary:
      "තේ, රබර් සහ ඇඟලුම් අපනයන ඉහළ යාම හේතුවෙන් පසුගිය කාර්තුවේ විදේශ විනිමය ඉපැයීම් සැලකිය යුතු ප්‍රගතියක් වාර්තා කර ඇතැයි ශ්‍රී ලංකා මහ බැංකුව සඳහන් කරයි.",
    category: {
      id: "cat-02",
      slug: "economy",
      name: "Economy",
      nameSinhala: "ආර්ථික",
    },
    author: {
      id: "usr-02",
      name: "නිලන්ති ද සිල්වා (ආර්ථික විශ්ලේෂක)",
    },
    publishedAt: "2026-10-14T05:30:00.000Z",
    viewCount: 980,
    likeCount: 45,
  },
  {
    id: "art-03",
    slug: "sri-lanka-cricket-prepares-for-world-series",
    title: "ශ්‍රී ලංකා ජාතික ක්‍රිකට් කණ්ඩායම විශේෂ පුහුණු කඳවුරක් ආරම්භ කරයි",
    summary:
      "ඉදිරි ජාත්‍යන්තර එක්දින තරගාවලිය ඉලක්ක කර ගනිමින් ශ්‍රී ලංකා සංචිතය කොළඹ ආර්. ප්‍රේමදාස ක්‍රීඩාංගණයේදී විශේෂ පුහුණු සැසියක් ආරම්භ කළේය.",
    category: {
      id: "cat-03",
      slug: "sports",
      name: "Sports",
      nameSinhala: "ක්‍රීඩා",
    },
    author: {
      id: "usr-01",
      name: "සුපුන් දිසානායක",
    },
    publishedAt: "2026-10-14T03:00:00.000Z",
    viewCount: 2150,
    likeCount: 160,
  },
  {
    id: "art-04",
    slug: "colombo-ai-summit-2026-launches",
    title: "දකුණු ආසියානු කෘත්‍රිම බුද්ධි සමුළුව කොළඹදී ඇරඹේ",
    summary:
      "කෘත්‍රිම බුද්ධිය සහ දේශීය භාෂා ආකෘති දියුණු කිරීමේ නවීන ප්‍රවණතා පිළිබඳ සාකච්ඡා කෙරෙන ජාත්‍යන්තර සමුළුව කොළඹදී අද ආරම්භ විය.",
    category: {
      id: "cat-04",
      slug: "technology",
      name: "Technology",
      nameSinhala: "තාක්ෂණික",
    },
    author: {
      id: "usr-02",
      name: "සඳුන් අබේවික්‍රම",
    },
    publishedAt: "2026-10-13T18:00:00.000Z",
    viewCount: 840,
    likeCount: 52,
  },
  {
    id: "art-05",
    slug: "unesco-recognizes-ancient-manuscripts",
    title: "ඓතිහාසික පුස්කොළ පොත් සංරක්ෂණය සඳහා යුනෙස්කෝ සහය",
    summary:
      "ශ්‍රී ලංකාවේ පුරාණ විහාරස්ථාන සතු පුස්කොළ පොත් ඩිජිටල්කරණය කර සංරක්ෂණය කිරීමේ ජාතික වැඩසටහනක් යුනෙස්කෝ අනුග්‍රහයෙන් ක්‍රියාත්මක වේ.",
    category: {
      id: "cat-06",
      slug: "entertainment",
      name: "Entertainment",
      nameSinhala: "කලාව සහ සංස්කෘතිය",
    },
    author: {
      id: "usr-01",
      name: "මාලතී ජයවර්ධන",
    },
    publishedAt: "2026-10-13T12:00:00.000Z",
    viewCount: 650,
    likeCount: 39,
  },
];

export async function getLeadArticle(): Promise<ArticleListItem> {
  return SAMPLE_ARTICLES[0];
}

export async function getRecentArticles(limit: number = 6): Promise<ArticleListItem[]> {
  return SAMPLE_ARTICLES.slice(0, limit);
}

export async function getArticlesByCategory(
  categorySlug: string
): Promise<ArticleListItem[]> {
  return SAMPLE_ARTICLES.filter(
    (art) => art.category.slug.toLowerCase() === categorySlug.toLowerCase()
  );
}

export async function getMostReadArticles(limit: number = 5): Promise<ArticleListItem[]> {
  return [...SAMPLE_ARTICLES].sort((a, b) => b.viewCount - a.viewCount).slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const match = SAMPLE_ARTICLES.find((art) => art.slug === slug);
  if (!match) return null;

  return {
    ...match,
    content: `${match.summary}\n\nමෙම පනත් කෙටුම්පත සම්බන්ධයෙන් පක්ෂ විපක්ෂ මන්ත්‍රීවරුන් අතර පැය ගණනාවක උණුසුම් විවාදයක් පැවැති අතර, රටේ තොරතුරු සන්නිවේදන ආරක්ෂාව සහ මාධ්‍යවේදීන්ගේ නිදහස සුරැකීම පිළිබඳව විශේෂ අවධානයක් යොමු විය.\n\nනව පනත යටතේ සයිබර් අපරාධ වැළැක්වීම, සාවද්‍ය තොරතුරු ප්‍රචාරණය පාලනය සහ පුරවැසියන්ගේ පෞද්ගලික දත්ත ආරක්ෂා කිරීම සඳහා වන ස්වාධීන අධිකාරියක් ස්ථාපිත කිරීමට නියමිත බව විෂයභාර අමාත්‍යවරයා සඳහන් කළේය.`,
    topicTags: ["ශ්‍රී ලංකා", match.category.nameSinhala, "ජාතික පුවත්"],
  };
}

export async function searchArticles(query: string): Promise<ArticleListItem[]> {
  if (!query) return [];
  const q = query.toLowerCase();
  return SAMPLE_ARTICLES.filter(
    (art) =>
      art.title.toLowerCase().includes(q) ||
      art.summary.toLowerCase().includes(q) ||
      art.category.name.toLowerCase().includes(q)
  );
}
