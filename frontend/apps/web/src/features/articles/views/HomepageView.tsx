import React from "react";
import {
  getArticlesByCategory,
  getLeadArticle,
  getRecentArticles,
} from "../queries/articleQueries";
import { ArticleHero } from "../components/ArticleHero";
import { ArticleCard } from "../components/ArticleCard";
import { BreakingNewsTicker } from "../../ticker/components/BreakingNewsTicker";
import { getActiveTickerItems } from "../../ticker/queries/tickerQueries";
import { AdBanner } from "../../ads/components/AdBanner";
import { AdPopup } from "../../ads/components/AdPopup";
import { getAdForPlacement } from "../../ads/queries/adQueries";
import { SectionHeader } from "@/design-system/primitives/SectionHeader";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { EmptyState } from "@/components/ui";

/** Number of stories shown under each topic on the homepage. */
const STORIES_PER_TOPIC = 2;
/** Number of stories in the "Latest news" row under the lead story. */
const LATEST_COUNT = 5;

export const HomepageView: React.FC = async () => {
  const [leadArticle, recentArticles, tickers, headerAd, sidebarAd, sidebarTallAd, popupAd, articlesByTopic] =
    await Promise.all([
      getLeadArticle(),
      getRecentArticles(LATEST_COUNT + 1), // enough for 5 even if the lead is among them
      getActiveTickerItems(),
      getAdForPlacement("header"),
      getAdForPlacement("sidebar"),
      getAdForPlacement("sidebar-tall"),
      getAdForPlacement("popup"),
      Promise.all(
        // A few extra per topic, since stories shown higher up are skipped.
        CATEGORIES.map((category) =>
          getArticlesByCategory(category.slug, LATEST_COUNT + STORIES_PER_TOPIC + 1)
        )
      ),
    ]);

  const secondaryArticles = recentArticles
    .filter((article) => article.id !== leadArticle?.id)
    .slice(0, LATEST_COUNT);

  // Stories already shown higher up the page aren't repeated in the topic sections.
  const shownIds = new Set(
    [leadArticle?.id, ...secondaryArticles.map((a) => a.id)].filter(Boolean)
  );
  const topicSections = CATEGORIES.map((category, i) => ({
    category,
    articles: articlesByTopic[i]
      .filter((article) => !shownIds.has(article.id))
      .slice(0, STORIES_PER_TOPIC),
  })).filter((topic) => topic.articles.length > 0);

  const latestNews = (
    <section aria-labelledby="latest-news-heading">
      <SectionHeader
        title="නවතම පුවත්"
        subtitle="ශ්‍රී ලංකාවේ සහ ලොව පුරා වැදගත්ම කාලීන සිදුවීම්"
        actionText="සියලු පුවත්"
        actionHref="/category/politics"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
        {secondaryArticles.map((article) => (
          <ArticleCard
            key={article.id}
            article={article}
            showByline={false}
            showImageLabels={false}
          />
        ))}
      </div>
    </section>
  );

  // One section per topic (Politics, Economy, ... Features), each with two stories.
  const mainContent = (
    <div className="space-y-10">
      {topicSections.map(({ category, articles }) => (
        <section
          key={category.slug}
          aria-label={`${category.nameSinhala} (${category.name})`}
          className="pt-2 border-t border-border"
          data-testid={`topic-${category.slug}`}
        >
          <SectionHeader
            title={category.nameSinhala}
            actionText="තවත් පුවත්"
            actionHref={PUBLIC_ROUTES.CATEGORY(category.slug)}
          />
          <div className="space-y-3">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="horizontal"
                showCategory={false}
                showByline={false}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );

  // Right-hand column: 300×250 rectangle, then a 300×600 half-page ad below it.
  const sidebarContent = (
    <>
      <AdBanner ad={sidebarAd} slot="sidebar" />
      <AdBanner ad={sidebarTallAd} slot="sidebar-tall" />
    </>
  );

  return (
    <div className="space-y-8">
      {/* Pop-up sponsor (at most once a day per browser) */}
      {popupAd && <AdPopup ad={popupAd} />}

      {/* 1. Breaking News Ticker (weather card lives in the header) */}
      <section aria-label="Live updates">
        <BreakingNewsTicker items={tickers} />
      </section>

      {/* 2. Top Leaderboard Ad Slot */}
      <section aria-label="Sponsored advertisement">
        <AdBanner ad={headerAd} slot="header" />
      </section>

      {leadArticle ? (
        <>
          {/* 3. Primary Lead Story Hero */}
          <section aria-label="Lead story">
            <ArticleHero leadArticle={leadArticle} />
          </section>

          {/* 4. Latest News (full width, 5 items) */}
          {secondaryArticles.length > 0 && latestNews}
        </>
      ) : (
        // No published stories yet, or the news service is unavailable.
        <EmptyState
          title="පුවත් තවම පළ වී නොමැත"
          description="නවතම පුවත් ඉතා ඉක්මනින් මෙහි පළවනු ඇත. කරුණාකර මඳ වේලාවකින් නැවත පිවිසෙන්න."
        />
      )}

      {/* 5. 12-Column Grid: Topic sections (8 cols) / Ad Sidebar (4 cols: 300×250 + 300×600) */}
      <section
        aria-label="Main newspaper narrative and trending sidebar"
        className="pt-2"
      >
        <EditorialLayoutGrid main={mainContent} rail={sidebarContent} />
      </section>
    </div>
  );
};
