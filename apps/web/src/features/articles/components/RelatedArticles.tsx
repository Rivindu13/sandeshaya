import React from "react";
import { ArticleListItem } from "../types";
import { ArticleCard } from "./ArticleCard";

export interface RelatedArticlesProps {
  articles: ArticleListItem[];
}

export const RelatedArticles: React.FC<RelatedArticlesProps> = ({ articles }) => {
  if (articles.length === 0) return null;

  return (
    <div className="mt-12 pt-8 border-t border-border">
      <h3 className="text-xl font-bold tracking-tight text-foreground mb-6">
        සබැඳි පුවත් (Related Articles)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.slice(0, 3).map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  );
};
