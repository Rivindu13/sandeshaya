import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { CategoryBadge } from "./CategoryBadge";
import { ArticleMeta } from "./ArticleMeta";
import { ArticleImageGraphic } from "./ArticleImageGraphic";

export interface ArticleHeroProps {
  leadArticle: ArticleListItem;
}

export const ArticleHero: React.FC<ArticleHeroProps> = ({ leadArticle }) => {
  const articleUrl = PUBLIC_ROUTES.ARTICLE(leadArticle.slug);

  return (
    <article className="group relative rounded-xl overflow-hidden border border-border bg-card shadow-md hover:shadow-lg transition-all duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch">
        {/* Media Column (7 Cols on desktop) */}
        <div className="lg:col-span-7 min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] flex relative overflow-hidden bg-neutral-900">
          <Link
            href={articleUrl}
            className="block w-full h-full"
            tabIndex={-1}
            aria-hidden="true"
          >
            <ArticleImageGraphic
              categorySlug={leadArticle.category.slug}
              title={leadArticle.title}
              imageUrl={leadArticle.coverImageUrl}
              isHero={true}
              aspectRatio="wide"
              className="h-full"
            />
          </Link>
        </div>

        {/* Narrative Content Column (5 Cols on desktop) */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-card">
          <div>
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs text-[11px] font-black uppercase tracking-wider bg-primary text-primary-foreground shadow-xs">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"
                  aria-hidden="true"
                />
                <span>ප්‍රධාන පුවත</span>
              </span>
              <CategoryBadge
                slug={leadArticle.category.slug}
                name={leadArticle.category.name}
                nameSinhala={leadArticle.category.nameSinhala}
              />
            </div>

            {/* Headline */}
            <h1 className="text-2xl sm:text-3xl lg:text-3xl xl:text-4xl font-extrabold leading-tight text-foreground tracking-tight group-hover:text-primary transition-colors">
              <Link
                href={articleUrl}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
              >
                {leadArticle.title}
              </Link>
            </h1>

            {/* Lead Story Summary */}
            <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-4">
              {leadArticle.summary}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-border flex flex-col gap-4">
            <ArticleMeta
              author={leadArticle.author}
              publishedAt={leadArticle.publishedAt}
              photographerCredit={leadArticle.photographerCredit}
            />

            <div className="pt-1">
              <Link
                href={articleUrl}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary hover:text-primary-hover group/link transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
              >
                <span>සම්පූර්ණ පුවත කියවන්න</span>
                <span
                  className="transition-transform group-hover/link:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
