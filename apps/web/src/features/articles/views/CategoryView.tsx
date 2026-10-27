import React from "react";
import { notFound } from "next/navigation";
import { CATEGORY_MAP } from "@/constants/categories";
import { getArticlesByCategory, getMostReadArticles } from "../queries/articleQueries";
import { ArticleCard } from "../components/ArticleCard";
import { MostReadSidebar } from "../components/MostReadSidebar";
import { EditorialLayoutGrid } from "@/design-system/primitives/Grid";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui";

export interface CategoryViewProps {
  slug: string;
}

export const CategoryView: React.FC<CategoryViewProps> = async ({ slug }) => {
  const category = CATEGORY_MAP.get(slug);

  if (!category) {
    notFound();
  }

  const [articles, mostRead] = await Promise.all([
    getArticlesByCategory(slug),
    getMostReadArticles(5),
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
          <ArticleCard key={article.id} article={article} variant="horizontal" />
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

      {/* Category Header */}
      <div className="border-b border-border pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">
          පුවත් අංශය (Category)
        </span>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-foreground">
          {category.nameSinhala} ({category.name})
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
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
