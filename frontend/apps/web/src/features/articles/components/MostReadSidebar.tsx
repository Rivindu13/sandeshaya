import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { ArticleImageGraphic } from "./ArticleImageGraphic";
import { TimeAgo } from "@/components/ui/TimeAgo";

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
      <div className="pb-3.5 mb-5 border-b-2 border-primary">
        <h3 className="font-extrabold text-base sm:text-lg tracking-tight text-foreground">
          වැඩිම පිරිසක් කියවූ
        </h3>
      </div>

      {/* List: thumbnail on the left, headline and time on the right */}
      <ol className="space-y-5">
        {articles.map((article) => {
          const articleUrl = PUBLIC_ROUTES.ARTICLE(article.slug);

          return (
            <li key={article.id}>
              <article className="group flex items-start gap-4">
                <Link
                  href={articleUrl}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block h-20 w-32 shrink-0 overflow-hidden rounded-xl"
                >
                  <ArticleImageGraphic
                    categorySlug={article.category.slug}
                    title={article.title}
                    imageUrl={article.coverImageUrl}
                    compact
                    className="h-full"
                  />
                </Link>

                <div className="flex-1 min-w-0 pt-0.5">
                  <h4 className="text-sm font-bold leading-snug text-foreground line-clamp-2">
                    <Link
                      href={articleUrl}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                    >
                      {article.title}
                    </Link>
                  </h4>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    {/* Clock icon */}
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <TimeAgo dateTime={article.publishedAt} />

                    {/* View count */}
                    <span aria-hidden="true" className="mx-1">
                      •
                    </span>
                    <svg
                      className="h-3.5 w-3.5 shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span data-testid="most-read-views">
                      {article.viewCount.toLocaleString("en-US")} views
                    </span>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </aside>
  );
};
