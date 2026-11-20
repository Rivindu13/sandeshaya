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

// Category details reused by the extra sample articles below.
const CATEGORY = {
  politics: { id: "cat-01", slug: "politics", name: "Politics", nameSinhala: "දේශපාලන" },
  economy: { id: "cat-02", slug: "economy", name: "Economy", nameSinhala: "ආර්ථික" },
  sports: { id: "cat-03", slug: "sports", name: "Sports", nameSinhala: "ක්‍රීඩා" },
  technology: { id: "cat-04", slug: "technology", name: "Technology", nameSinhala: "තාක්ෂණික" },
  world: { id: "cat-05", slug: "world", name: "World", nameSinhala: "විදේශ" },
  entertainment: {
    id: "cat-06",
    slug: "entertainment",
    name: "Entertainment",
    nameSinhala: "කලාව සහ සංස්කෘතිය",
  },
  editorial: { id: "cat-07", slug: "editorial", name: "Editorial", nameSinhala: "විශේෂාංග" },
} as const;

// Extra sample articles so every category page lists three stories.
// They are older than the articles above, so the homepage keeps showing the
// same stories, and their view counts stay below the current most-read list.
SAMPLE_ARTICLES.push(
  // දේශපාලන (Politics)
  {
    id: "art-08",
    slug: "provincial-council-elections-date-announced",
    title: "පළාත් සභා මැතිවරණය පැවැත්වීමේ දිනය මැතිවරණ කොමිසම නිවේදනය කරයි",
    summary:
      "වසර කිහිපයක් තිස්සේ කල් ගිය පළාත් සභා මැතිවරණය ලබන වසරේ මුල් කාර්තුවේදී පැවැත්වීමට නියමිත බව මැතිවරණ කොමිෂන් සභාව අද නිල වශයෙන් ප්‍රකාශයට පත් කළේය.",
    category: CATEGORY.politics,
    author: { id: "usr-01", name: "කසුන් පෙරේරා (දේශපාලන වාර්තාකරු)" },
    publishedAt: "2026-10-12T09:00:00.000Z",
    viewCount: 610,
    likeCount: 34,
  },
  {
    id: "art-09",
    slug: "local-government-reform-bill-debate",
    title: "පළාත් පාලන ප්‍රතිසංස්කරණ පනත් කෙටුම්පත ගැන පාර්ලිමේන්තුවේ විවාදයක්",
    summary:
      "ප්‍රාදේශීය සභාවල බලතල සහ අරමුදල් බෙදාහැරීම වෙනස් කිරීමට යෝජිත පනත් කෙටුම්පත පිළිබඳ දෙදින විවාදය අද පාර්ලිමේන්තුවේදී ආරම්භ විය.",
    category: CATEGORY.politics,
    author: { id: "usr-03", name: "රුවන් ගුණසේකර" },
    publishedAt: "2026-10-11T07:30:00.000Z",
    viewCount: 420,
    likeCount: 18,
  },

  // ආර්ථික (Economy)
  {
    id: "art-10",
    slug: "tourism-earnings-rise-september",
    title: "සැප්තැම්බර් මාසයේ සංචාරක ආදායම සියයට 12කින් ඉහළට",
    summary:
      "යුරෝපීය සහ ඉන්දීය සංචාරකයින්ගේ පැමිණීම වැඩි වීමත් සමඟ සැප්තැම්බර් මාසයේ සංචාරක ක්ෂේත්‍රයේ විදේශ විනිමය ඉපැයීම් සැලකිය යුතු ලෙස ඉහළ ගොස් ඇතැයි සංචාරක සංවර්ධන අධිකාරිය පවසයි.",
    category: CATEGORY.economy,
    author: { id: "usr-02", name: "නිලන්ති ද සිල්වා (ආර්ථික විශ්ලේෂක)" },
    publishedAt: "2026-10-12T05:00:00.000Z",
    viewCount: 540,
    likeCount: 26,
  },
  {
    id: "art-11",
    slug: "monsoon-rains-boost-paddy-harvest",
    title: "මෝසම් වැසි හේතුවෙන් මෙවර මහ කන්නයේ වී අස්වැන්න ඉහළට",
    summary:
      "පසුගිය සති කිහිපයේ ලැබුණු මෝසම් වැසි හේතුවෙන් ජලාශවල ජල මට්ටම ඉහළ ගිය අතර, මෙවර මහ කන්නයේ වී අස්වැන්න වාර්තාගත මට්ටමකට ළඟා වනු ඇතැයි කෘෂිකර්ම දෙපාර්තමේන්තුව පවසයි.",
    category: CATEGORY.economy,
    author: { id: "usr-04", name: "චමිලා රත්නායක" },
    publishedAt: "2026-10-10T08:00:00.000Z",
    viewCount: 380,
    likeCount: 15,
  },

  // ක්‍රීඩා (Sports)
  {
    id: "art-12",
    slug: "national-rugby-team-wins-asia-qualifier",
    title: "ජාතික රග්බි කණ්ඩායම ආසියානු සුදුසුකම් තරගයෙන් ජය ගනී",
    summary:
      "කොළඹ රේස්කෝස් ක්‍රීඩාංගණයේදී පැවති ආසියානු රග්බි ශූරතාවලියේ සුදුසුකම් තරගයෙන් ශ්‍රී ලංකා කණ්ඩායම ලකුණු 10ක පරතරයකින් ජයග්‍රහණය කළේය.",
    category: CATEGORY.sports,
    author: { id: "usr-01", name: "සුපුන් දිසානායක" },
    publishedAt: "2026-10-12T16:00:00.000Z",
    viewCount: 590,
    likeCount: 48,
  },
  {
    id: "art-13",
    slug: "school-athletics-championship-records",
    title: "පාසල් මලල ක්‍රීඩා ශූරතාවලියේ නව වාර්තා තුනක්",
    summary:
      "දියගම මහින්ද රාජපක්ෂ ක්‍රීඩාංගණයේදී පැවති අන්තර් පාසල් මලල ක්‍රීඩා ශූරතාවලියේදී තරුණ ක්‍රීඩකයින් විසින් නව ජාතික පාසල් වාර්තා තුනක් තබන ලදී.",
    category: CATEGORY.sports,
    author: { id: "usr-05", name: "ඉෂාරා විජේසිංහ" },
    publishedAt: "2026-10-11T11:00:00.000Z",
    viewCount: 350,
    likeCount: 22,
  },

  // තාක්ෂණික (Technology)
  {
    id: "art-14",
    slug: "rural-schools-high-speed-internet",
    title: "ග්‍රාමීය පාසල් 500කට අධිවේගී අන්තර්ජාල පහසුකම්",
    summary:
      "ඩිජිටල් අධ්‍යාපනය ප්‍රවර්ධනය කිරීමේ ජාතික වැඩසටහන යටතේ දිවයින පුරා ග්‍රාමීය පාසල් 500කට ෆයිබර් ඔප්ටික් අන්තර්ජාල සම්බන්ධතා ලබා දීම ආරම්භ විය.",
    category: CATEGORY.technology,
    author: { id: "usr-02", name: "සඳුන් අබේවික්‍රම" },
    publishedAt: "2026-10-12T06:30:00.000Z",
    viewCount: 560,
    likeCount: 37,
  },
  {
    id: "art-15",
    slug: "local-startups-sinhala-voice-assistant",
    title: "සිංහල භාෂාවෙන් ක්‍රියා කරන හඬ සහායකයක් දේශීය සමාගමකින්",
    summary:
      "කොළඹ පිහිටි නවෝත්පාදන සමාගමක් විසින් සිංහල කථනය හඳුනාගෙන ප්‍රතිචාර දක්වන ජංගම යෙදුමක් හඳුන්වා දුන් අතර, එය ගොවීන් සහ කුඩා ව්‍යාපාරිකයින් ඉලක්ක කරගෙන ඇත.",
    category: CATEGORY.technology,
    author: { id: "usr-03", name: "රුවන් ගුණසේකර" },
    publishedAt: "2026-10-10T13:00:00.000Z",
    viewCount: 410,
    likeCount: 29,
  },

  // විදේශ (World)
  {
    id: "art-16",
    slug: "un-climate-summit-island-nations",
    title: "එක්සත් ජාතීන්ගේ දේශගුණ සමුළුවේදී දූපත් රාජ්‍යවල ආරක්ෂාව ගැන අවධානය",
    summary:
      "මුහුදු මට්ටම ඉහළ යාමෙන් බලපෑමට ලක්වන දූපත් රාජ්‍ය සඳහා විශේෂ අරමුදලක් පිහිටුවීමේ යෝජනාවට රටවල් රැසක් සහාය පළ කළ බව වාර්තා වේ.",
    category: CATEGORY.world,
    author: { id: "usr-04", name: "චමිලා රත්නායක" },
    publishedAt: "2026-10-12T10:00:00.000Z",
    viewCount: 480,
    likeCount: 21,
  },
  {
    id: "art-17",
    slug: "india-sri-lanka-ferry-service-expands",
    title: "ඉන්දියාව සහ ශ්‍රී ලංකාව අතර මගී නැව් සේවාව පුළුල් කෙරේ",
    summary:
      "නාගපට්ටිනම් සහ කන්කසන්තුරෙයි වරාය අතර ධාවනය වන මගී නැව් සේවාව සතියකට වාර හතරක් දක්වා වැඩි කිරීමට දෙරටේ බලධාරීන් එකඟ වී ඇත.",
    category: CATEGORY.world,
    author: { id: "usr-03", name: "රුවන් ගුණසේකර" },
    publishedAt: "2026-10-11T04:00:00.000Z",
    viewCount: 330,
    likeCount: 14,
  },

  // කලාව සහ සංස්කෘතිය (Entertainment)
  {
    id: "art-18",
    slug: "traditional-dance-festival-kandy",
    title: "මහනුවර උඩරට නර්තන උළෙල සඳහා කලාකරුවන් 300ක්",
    summary:
      "උඩරට, පහතරට සහ සබරගමු නර්තන සම්ප්‍රදායන් එකම වේදිකාවට ගෙන එන වාර්ෂික නර්තන උළෙල ලබන සති අන්තයේ මහනුවරදී පැවැත්වේ.",
    category: CATEGORY.entertainment,
    author: { id: "usr-04", name: "දිල්හානි පෙරේරා" },
    publishedAt: "2026-10-12T12:30:00.000Z",
    viewCount: 440,
    likeCount: 31,
  },

  // විශේෂාංග (Editorial)
  {
    id: "art-19",
    slug: "new-national-education-reforms-announced",
    title: "පාසල් අධ්‍යාපනය සඳහා නව ප්‍රතිසංස්කරණ යෝජනා ඉදිරිපත් කෙරේ",
    summary:
      "ඩිජිටල් සාක්ෂරතාව සහ වෘත්තීය පුහුණුව පාසල් විෂය මාලාවට ඇතුළත් කිරීම ඇතුළු නව අධ්‍යාපන ප්‍රතිසංස්කරණ යෝජනා මාලාවක් අධ්‍යාපන අමාත්‍යාංශය විසින් ප්‍රසිද්ධියට පත් කරන ලදී.",
    category: CATEGORY.editorial,
    author: { id: "usr-05", name: "ඉෂාරා විජේසිංහ" },
    publishedAt: "2026-10-12T03:00:00.000Z",
    viewCount: 520,
    likeCount: 40,
  },
  {
    id: "art-20",
    slug: "special-report-coastal-erosion",
    title: "විශේෂ වාර්තාව: බස්නාහිර වෙරළ තීරයේ ඛාදනය සහ ධීවර ප්‍රජාව",
    summary:
      "වසරින් වසර වේගවත් වන වෙරළ ඛාදනය නිසා ගම්මාන කිහිපයක ධීවර පවුල් මුහුණ දෙන අභියෝග සහ ඒ සඳහා යෝජිත විසඳුම් පිළිබඳ සන්දේශය කළ විමර්ශනාත්මක වාර්තාව.",
    category: CATEGORY.editorial,
    author: { id: "usr-01", name: "මාලතී ජයවර්ධන" },
    publishedAt: "2026-10-11T02:00:00.000Z",
    viewCount: 460,
    likeCount: 52,
  },
  {
    id: "art-21",
    slug: "interview-young-scientists",
    title: "සම්මුඛ සාකච්ඡාව: ජාත්‍යන්තර සම්මාන දිනූ තරුණ විද්‍යාඥයින් දෙදෙනා",
    summary:
      "ජල පවිත්‍රකරණ තාක්ෂණයක් සොයාගැනීම වෙනුවෙන් ජාත්‍යන්තර සම්මානයක් දිනූ විශ්වවිද්‍යාල පර්යේෂකයින් දෙදෙනා සිය අත්දැකීම් සහ අනාගත සැලසුම් සන්දේශය සමඟ බෙදා ගනී.",
    category: CATEGORY.editorial,
    author: { id: "usr-05", name: "ඉෂාරා විජේසිංහ" },
    publishedAt: "2026-10-10T05:00:00.000Z",
    viewCount: 300,
    likeCount: 27,
  }
);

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

/* --------------------------------------------------------------------------
 * Live view counts
 *
 * A "view" is recorded each time a reader opens an article page (see
 * recordArticleView). Counts start from each sample article's viewCount and
 * are kept in server memory, so they last until the server restarts. Swap
 * this for the articles table's view_count column once the database is
 * connected.
 * ------------------------------------------------------------------------ */

const viewStore = globalThis as unknown as { __sandeshayaViews?: Map<string, number> };

function viewCounts(): Map<string, number> {
  if (!viewStore.__sandeshayaViews) {
    viewStore.__sandeshayaViews = new Map(SAMPLE_ARTICLES.map((a) => [a.slug, a.viewCount]));
  }
  return viewStore.__sandeshayaViews;
}

/** The article with its current (live) view count. */
function withLiveViews<T extends ArticleListItem>(article: T): T {
  return { ...article, viewCount: viewCounts().get(article.slug) ?? article.viewCount };
}

/** Add one view to an article. Returns the new total, or null if there is no such article. */
export function recordArticleView(slug: string): number | null {
  if (!SAMPLE_ARTICLES.some((a) => a.slug === slug)) return null;
  const next = (viewCounts().get(slug) ?? 0) + 1;
  viewCounts().set(slug, next);
  return next;
}

/** Only for tests: start the view counts again from the sample data. */
export function resetViewCounts(): void {
  viewStore.__sandeshayaViews = undefined;
}

/** Tell Next.js these results change per request, so they aren't prerendered stale. */
async function markDynamic(): Promise<void> {
  try {
    const { connection } = await import("next/server");
    await connection();
  } catch {
    // Outside a request (e.g. tests): nothing to opt out of.
  }
}

/** The articles with the most views, most viewed first (used by "වැඩිම පිරිසක් කියවූ"). */
export async function getMostReadArticles(limit: number = 5): Promise<ArticleListItem[]> {
  await markDynamic();
  return SAMPLE_ARTICLES.map(withLiveViews)
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const found = SAMPLE_ARTICLES.find((art) => art.slug === slug);
  if (!found) return null;
  const match = withLiveViews(found);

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
