import React from "react";
import {
  getLeadArticle,
  getRecentArticles,
  getMostReadArticles,
} from "../queries/articleQueries";
import { ArticleHero } from "../components/ArticleHero";
import { MostReadSidebar } from "../components/MostReadSidebar";
import { ArticleCard } from "../components/ArticleCard";
import { NewsletterCard } from "../components/NewsletterCard";
import { BreakingNewsTicker } from "../../ticker/components/BreakingNewsTicker";
import { getActiveTickerItems } from "../../ticker/queries/tickerQueries";
import { WeatherCard } from "../../weather/components/WeatherCard";
import { getCurrentWeather } from "../../weather/services/weatherService";
import { AdBanner } from "../../ads/components/AdBanner";
import { getAdForPlacement } from "../../ads/queries/adQueries";
import { SectionHeader } from "@/design-system/primitives/SectionHeader";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";

export const HomepageView: React.FC = async () => {
  const [leadArticle, recentArticles, mostRead, tickers, weather, headerAd] =
    await Promise.all([
      getLeadArticle(),
      getRecentArticles(8),
      getMostReadArticles(5),
      getActiveTickerItems(),
      getCurrentWeather(),
      getAdForPlacement("header"),
    ]);

  const secondaryArticles = recentArticles.slice(1, 4);
  const feedArticles = recentArticles.slice(4);

  const mainContent = (
    <div className="space-y-10">
      {/* Latest Updates Section (3-Column Grid) */}
      <section aria-labelledby="latest-news-heading">
        <SectionHeader
          title="නවතම පුවත්"
          subtitle="ශ්‍රී ලංකාවේ සහ ලොව පුරා වැදගත්ම කාලීන සිදුවීම්"
          actionText="සියලු පුවත්"
          actionHref="/category/politics"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {secondaryArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>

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
      <MostReadSidebar articles={mostRead} />
      <AdBanner ad={null} slot="sidebar" />
      <NewsletterCard />
    </>
  );

  return (
    <div className="space-y-8">
      {/* 1. Ticker & Weather Row (8 cols Ticker / 4 cols Weather on Desktop) */}
      <section
        aria-label="Live updates and weather"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        <div className="lg:col-span-8">
          <BreakingNewsTicker items={tickers} />
        </div>
        <div className="lg:col-span-4">
          <WeatherCard weather={weather} />
        </div>
      </section>

      {/* 2. Top Leaderboard Ad Slot */}
      <section aria-label="Sponsored advertisement">
        <AdBanner ad={headerAd} slot="header" />
      </section>

      {/* 3. Primary Lead Story Hero */}
      <section aria-label="Lead story">
        <ArticleHero leadArticle={leadArticle} />
      </section>

      {/* 4. 12-Column Newspaper Layout Grid (8 cols Main / 4 cols Sidebar) */}
      <section
        aria-label="Main newspaper narrative and trending sidebar"
        className="pt-2"
      >
        <EditorialLayoutGrid main={mainContent} rail={sidebarContent} />
      </section>
    </div>
  );
};
