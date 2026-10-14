import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { CategoryBadge } from "./CategoryBadge";
import { ArticleMeta } from "./ArticleMeta";

export interface ArticleHeroProps {
  leadArticle: ArticleListItem;
}

export const ArticleHero: React.FC<ArticleHeroProps> = ({ leadArticle }) => {
  const articleUrl = PUBLIC_ROUTES.ARTICLE(leadArticle.slug);

  return (
    <article className="group relative rounded-xl overflow-hidden border border-border bg-card shadow-md">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        <div className="lg:col-span-7 bg-muted h-72 sm:h-96 lg:h-auto min-h-[300px] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-tr from-black/80 via-black/40 to-transparent z-10 lg:hidden" />
          <div className="w-full h-full bg-linear-to-br from-neutral-800 to-neutral-950 flex items-center justify-center text-neutral-400 font-bold text-lg">
            සන්දේශය ප්‍රධාන පුවත (Lead Story)
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded-xs text-xs font-black uppercase tracking-wider bg-rose-600 text-white animate-pulse">
              විශේෂ පුවත
            </span>
            <CategoryBadge
              slug={leadArticle.category.slug}
              name={leadArticle.category.name}
              nameSinhala={leadArticle.category.nameSinhala}
            />
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-foreground group-hover:text-primary transition-colors">
            <Link href={articleUrl}>{leadArticle.title}</Link>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-4">
            {leadArticle.summary}
          </p>

          <ArticleMeta
            author={leadArticle.author}
            publishedAt={leadArticle.publishedAt}
            photographerCredit={leadArticle.photographerCredit}
            className="mt-6 pt-4 border-t border-border"
          />
        </div>
      </div>
    </article>
  );
};
