import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ArticleListItem } from "../types";
import { CategoryBadge } from "./CategoryBadge";
import { ArticleMeta } from "./ArticleMeta";

export interface ArticleCardProps {
  article: ArticleListItem;
  variant?: "standard" | "compact" | "horizontal";
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = "standard",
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
        <h4 className="text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
          <Link href={articleUrl}>{article.title}</Link>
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
      <article className="group flex flex-col sm:flex-row gap-4 py-4 border-b border-border last:border-0">
        <div className="w-full sm:w-48 h-32 bg-muted rounded-md shrink-0 overflow-hidden relative">
          <div className="w-full h-full bg-linear-to-br from-muted to-border flex items-center justify-center text-muted-foreground text-xs font-semibold">
            සන්දේශය News
          </div>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="mb-1.5">
            <CategoryBadge
              slug={article.category.slug}
              name={article.category.name}
              nameSinhala={article.category.nameSinhala}
            />
          </div>
          <h3 className="text-lg font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
            <Link href={articleUrl}>{article.title}</Link>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
          <ArticleMeta
            author={article.author}
            publishedAt={article.publishedAt}
            className="mt-2"
          />
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-lg border border-border bg-card overflow-hidden shadow-xs hover:shadow-md transition-shadow">
      <div className="h-48 w-full bg-linear-to-br from-muted to-border flex items-center justify-center text-muted-foreground text-sm font-semibold relative">
        සන්දේශය Exclusive
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-2">
          <CategoryBadge
            slug={article.category.slug}
            name={article.category.name}
            nameSinhala={article.category.nameSinhala}
          />
        </div>
        <h3 className="text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
          <Link href={articleUrl}>{article.title}</Link>
        </h3>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
          {article.summary}
        </p>
        <ArticleMeta
          author={article.author}
          publishedAt={article.publishedAt}
          className="mt-4 pt-3 border-t border-border"
        />
      </div>
    </article>
  );
};
