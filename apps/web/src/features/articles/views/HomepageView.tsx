import React from "react";
import {
  getLeadArticle,
  getRecentArticles,
  getMostReadArticles,
} from "../queries/articleQueries";
import { ArticleHero } from "../components/ArticleHero";
import { MostReadSidebar } from "../components/MostReadSidebar";
import { ArticleCard } from "../components/ArticleCard";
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
    <div className="space-y-8">
      <section>
        <SectionHeader title="නවතම පුවත් (Latest Updates)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {secondaryArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      {feedArticles.length > 0 && (
        <section className="pt-4 border-t border-border">
          <SectionHeader title="තවත් පුවත් (More News)" />
          <div className="space-y-2">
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
    </>
  );

  return (
    <div className="space-y-6">
      {/* Ticker & Weather bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8">
          <BreakingNewsTicker items={tickers} />
        </div>
        <div className="lg:col-span-4">
          <WeatherCard weather={weather} />
        </div>
      </div>

      {/* Header Ad Slot */}
      <AdBanner ad={headerAd} slot="header" />

      {/* Hero Section */}
      <ArticleHero leadArticle={leadArticle} />

      {/* Main Grid + Sidebar using EditorialLayoutGrid */}
      <div className="pt-4">
        <EditorialLayoutGrid main={mainContent} rail={sidebarContent} />
      </div>
    </div>
  );
};
