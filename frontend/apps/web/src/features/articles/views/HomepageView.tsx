import React from "react";
import { getLeadArticle, getRecentArticles } from "../queries/articleQueries";
import { ArticleHero } from "../components/ArticleHero";
import { ArticleCard } from "../components/ArticleCard";
import { NewsletterCard } from "../components/NewsletterCard";
import { BreakingNewsTicker } from "../../ticker/components/BreakingNewsTicker";
import { getActiveTickerItems } from "../../ticker/queries/tickerQueries";
import { AdBanner } from "../../ads/components/AdBanner";
import { getAdForPlacement } from "../../ads/queries/adQueries";
import { SectionHeader } from "@/design-system/primitives/SectionHeader";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";

export const HomepageView: React.FC = async () => {
  const [leadArticle, recentArticles, tickers, headerAd] = await Promise.all([
    getLeadArticle(),
    getRecentArticles(8),
    getActiveTickerItems(),
    getAdForPlacement("header"),
  ]);

  const secondaryArticles = recentArticles.slice(1, 6);
  const feedArticles = recentArticles.slice(6);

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

  const mainContent = (
    <div className="space-y-10">
      {/* In-depth Features & Extended Feed */}
      {feedArticles.length > 0 && (
        <section
          aria-labelledby="more-news-heading"
          className="pt-2 border-t border-border"
        >
          <SectionHeader
            title="විශේෂ වාර්තාකරණය"
            subtitle="විමර්ශනාත්මක ලිපි, කාලීන සම්මුඛ සාකච්ඡා සහ ගැඹුරු විග්‍රහයන්"
          />
          <div className="space-y-3">
            {feedArticles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        </section>
      )}
    </div>
  );

  const sidebarContent = (
    <>
      <AdBanner ad={null} slot="sidebar" />
      <NewsletterCard />
    </>
  );

  return (
    <div className="space-y-8">
      {/* 1. Breaking News Ticker (weather card lives in the header) */}
      <section aria-label="Live updates">
        <BreakingNewsTicker items={tickers} />
      </section>

      {/* 2. Top Leaderboard Ad Slot */}
      <section aria-label="Sponsored advertisement">
        <AdBanner ad={headerAd} slot="header" />
      </section>

      {/* 3. Primary Lead Story Hero */}
      <section aria-label="Lead story">
        <ArticleHero leadArticle={leadArticle} />
      </section>

      {/* 4. Latest News (full width, 5 items) */}
      {latestNews}

      {/* 5. 12-Column Grid: Special Reports (8 cols) / Ad + Newsletter Sidebar (4 cols) */}
      <section
        aria-label="Main newspaper narrative and trending sidebar"
        className="pt-2"
      >
        <EditorialLayoutGrid main={mainContent} rail={sidebarContent} />
      </section>
    </div>
  );
};
