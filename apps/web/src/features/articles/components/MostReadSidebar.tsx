import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";

export interface MostReadSidebarProps {
  articles: ArticleListItem[];
}

export const MostReadSidebar: React.FC<MostReadSidebarProps> = ({ articles }) => {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
        <span className="text-primary font-bold text-lg">🔥</span>
        <h3 className="font-extrabold text-base tracking-tight text-foreground">
          වැඩිම පිරිසක් කියවූ (Trending News)
        </h3>
      </div>
      <div className="space-y-4">
        {articles.map((article, index) => (
          <article key={article.id} className="group flex gap-3 items-start">
            <span className="text-2xl font-black text-muted-foreground/50 group-hover:text-primary transition-colors w-6 shrink-0">
              {index + 1}
            </span>
            <div className="flex-1">
              <span className="text-xs font-semibold text-primary block mb-0.5">
                {article.category.nameSinhala}
              </span>
              <h4 className="text-sm font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
                <Link href={PUBLIC_ROUTES.ARTICLE(article.slug)}>{article.title}</Link>
              </h4>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
