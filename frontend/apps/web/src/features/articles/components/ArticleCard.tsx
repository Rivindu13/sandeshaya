import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { CategoryBadge } from "./CategoryBadge";
import { ArticleMeta } from "./ArticleMeta";
import { ArticleImageGraphic } from "./ArticleImageGraphic";

export interface ArticleCardProps {
  article: ArticleListItem;
  variant?: "standard" | "compact" | "horizontal";
  /** Show the author name in the byline row (standard and horizontal variants). Defaults to true. */
  showByline?: boolean;
  /** Show the category/photo-credit labels over the image (standard and horizontal variants). Defaults to true. */
  showImageLabels?: boolean;
  /**
   * Horizontal variant only: show the category tag above the headline and the
   * category label over the picture. Defaults to true.
   */
  showCategory?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = "standard",
  showByline = true,
  showImageLabels = true,
  showCategory = true,
}) => {
  const articleUrl = PUBLIC_ROUTES.ARTICLE(article.slug);

  if (variant === "compact") {
    return (
      <article className="group py-3 border-b border-border last:border-0">
        <CategoryBadge
          slug={article.category.slug}
          name={article.category.name}
          nameSinhala={article.category.nameSinhala}
          className="mb-1.5"
        />
        <h4 className="text-sm font-bold leading-snug transition-colors line-clamp-2">
          <Link
            href={articleUrl}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {article.title}
          </Link>
        </h4>
        <div className="mt-1 text-xs text-muted-foreground">
          {new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Colombo",
            month: "short",
            day: "numeric",
          }).format(new Date(article.publishedAt))}
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group flex flex-col sm:flex-row gap-4 py-4 border-b border-border last:border-0 hover:bg-secondary/30 rounded-lg p-3 transition-colors">
        <div className="w-full sm:w-52 h-36 shrink-0 rounded-md overflow-hidden relative border border-border">
          <Link
            href={articleUrl}
            tabIndex={-1}
            aria-hidden="true"
            className="block w-full h-full"
          >
            <ArticleImageGraphic
              categorySlug={article.category.slug}
              title={article.title}
              imageUrl={article.coverImageUrl}
              aspectRatio="16:9"
              className="h-full"
              showLabels={showCategory && showImageLabels}
            />
          </Link>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          {showCategory && (
            <div className="mb-2">
              <CategoryBadge
                slug={article.category.slug}
                name={article.category.name}
                nameSinhala={article.category.nameSinhala}
              />
            </div>
          )}
          <h3 className="text-base sm:text-lg font-bold leading-snug text-foreground transition-colors">
            <Link
              href={articleUrl}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              {article.title}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
          <ArticleMeta
            author={article.author}
            publishedAt={article.publishedAt}
            showAuthor={showByline}
            className="mt-3 pt-2 border-t border-border/60"
          />
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-lg border border-border bg-card overflow-hidden shadow-xs hover:shadow-md transition-all duration-200">
      <div className="h-48 w-full relative overflow-hidden border-b border-border">
        <Link
          href={articleUrl}
          tabIndex={-1}
          aria-hidden="true"
          className="block w-full h-full"
        >
          <ArticleImageGraphic
            categorySlug={article.category.slug}
            title={article.title}
            imageUrl={article.coverImageUrl}
            aspectRatio="16:9"
            className="h-full"
            showLabels={showImageLabels}
          />
        </Link>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-2.5">
          <CategoryBadge
            slug={article.category.slug}
            name={article.category.name}
            nameSinhala={article.category.nameSinhala}
          />
        </div>
        <h3 className="text-base font-bold leading-snug text-foreground transition-colors line-clamp-2">
          <Link
            href={articleUrl}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
          {article.summary}
        </p>
        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          showAuthor={showByline}
          className="mt-4 pt-3 border-t border-border"
        />
      </div>
    </article>
  );
};
