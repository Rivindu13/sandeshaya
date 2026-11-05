import React from "react";
import { ArticleListItem } from "../types";
import { ArticleCard } from "./ArticleCard";

export interface ArticleCardGridProps {
  articles: ArticleListItem[];
  title?: string;
  columns?: 2 | 3 | 4;
}

export const ArticleCardGrid: React.FC<ArticleCardGridProps> = ({
  articles,
  title,
  columns = 3,
}) => {
  const colClass = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <section className="my-6">
      {title && (
        <div className="flex items-center justify-between pb-3 mb-6 border-b-2 border-primary">
          <h2 className="text-xl font-extrabold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
      )}
      <div className={`grid gap-6 ${colClass}`}>
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
};
