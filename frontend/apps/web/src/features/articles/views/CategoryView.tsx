import React from "react";
import { notFound } from "next/navigation";
import { CATEGORY_MAP } from "@/constants/categories";
import { getArticlesByCategory, getMostReadArticles } from "../queries/articleQueries";
import { ArticleCard } from "../components/ArticleCard";
import { MostReadSidebar } from "../components/MostReadSidebar";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui";
import { AdBanner } from "@/features/ads/components/AdBanner";
import { getAdForPlacement } from "@/features/ads/queries/adQueries";

export interface CategoryViewProps {
  slug: string;
}

export const CategoryView: React.FC<CategoryViewProps> = async ({ slug }) => {
  const category = CATEGORY_MAP.get(slug);

  if (!category) {
    notFound();
  }

  const [articles, mostRead, leaderboardAd] = await Promise.all([
    getArticlesByCategory(slug),
    getMostReadArticles(5),
    getAdForPlacement("category-leaderboard"),
  ]);

  const mainContent =
    articles.length === 0 ? (
      <EmptyState
        title="මෙම අංශය සඳහා මෙතෙක් පුවත් පළවී නොමැත"
        description={`${category.nameSinhala} (${category.name}) අංශයේ නවතම පුවත් වාර්තා ඉතා ඉක්මනින් මෙහි පළවනු ඇත.`}
      />
    ) : (
      <div className="space-y-4">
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
    );

  return (
    <div className="space-y-6">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: "මුල් පිටුව", href: "/" },
          { label: `${category.nameSinhala} (${category.name})`, active: true },
        ]}
      />

      {/* 728×90 leaderboard ad between the breadcrumbs and the category title */}
      <section aria-label="Sponsored advertisement">
        <AdBanner ad={leaderboardAd} slot="category-leaderboard" />
      </section>

      {/* Category Header */}
      <div className="border-b border-border pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">
          පුවත් අංශය (Category)
        </span>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-foreground">
          {category.nameSinhala} ({category.name})
        </h1>
      </div>

      <div className="pt-2">
        <EditorialLayoutGrid
          main={mainContent}
          rail={<MostReadSidebar articles={mostRead} />}
        />
      </div>
    </div>
  );
};
