import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { CategoryBadge } from "./CategoryBadge";

export interface MostReadSidebarProps {
  articles: ArticleListItem[];
}

export const MostReadSidebar: React.FC<MostReadSidebarProps> = ({ articles }) => {
  return (
    <aside
      className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs"
      aria-label="Trending news"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 mb-5 border-b-2 border-primary">
        <div className="flex items-center gap-2">
          <span className="text-primary text-xl" aria-hidden="true">
            🔥
          </span>
          <h3 className="font-extrabold text-base sm:text-lg tracking-tight text-foreground">
            වැඩිම පිරිසක් කියවූ
          </h3>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Trending
        </span>
      </div>

      {/* List */}
      <div className="space-y-4 divide-y divide-border/60">
        {articles.map((article, index) => {
          const rankFormatted = String(index + 1).padStart(2, "0");

          return (
            <article
              key={article.id}
              className={`group flex items-start gap-3.5 ${index > 0 ? "pt-4" : ""}`}
            >
              {/* Rank Counter */}
              <span
                className={`text-2xl font-black shrink-0 w-8 text-center transition-colors ${
                  index === 0
                    ? "text-primary"
                    : index < 3
                      ? "text-foreground/70 group-hover:text-primary"
                      : "text-muted-foreground/40 group-hover:text-primary"
                }`}
                aria-label={`Rank ${index + 1}`}
              >
                {rankFormatted}
              </span>

              {/* Item Info */}
              <div className="flex-1 min-w-0">
                <div className="mb-1">
                  <CategoryBadge
                    slug={article.category.slug}
                    name={article.category.name}
                    nameSinhala={article.category.nameSinhala}
                  />
                </div>
                <h4 className="text-sm font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  <Link
                    href={PUBLIC_ROUTES.ARTICLE(article.slug)}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                  >
                    {article.title}
                  </Link>
                </h4>
                <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span aria-hidden="true">👁️</span>
                    <span>{article.viewCount.toLocaleString()} කියවීම්</span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
};
