import React from "react";
import { ArticleAuthor } from "../types";
import { Avatar } from "@/components/ui";

export interface ArticleMetaProps {
  author: ArticleAuthor;
  publishedAt: string;
  photographerCredit?: string | null;
  readTimeMinutes?: number;
  /** Show the author avatar and name. Defaults to true. */
  showAuthor?: boolean;
  className?: string;
}

export const ArticleMeta: React.FC<ArticleMetaProps> = ({
  author,
  publishedAt,
  photographerCredit,
  readTimeMinutes = 3,
  showAuthor = true,
  className = "",
}) => {
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(publishedAt));

  return (
    <div
      className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${className}`}
    >
      {showAuthor && (
        <>
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Avatar name={author.name} alt={author.name} size="xs" />
            <span>{author.name}</span>
          </div>
          <span>•</span>
        </>
      )}
      <time dateTime={publishedAt}>{formattedDate}</time>
      <span>•</span>
      <span>{readTimeMinutes} min read</span>
      {photographerCredit && (
        <>
          <span>•</span>
          <span className="italic">📸 {photographerCredit}</span>
        </>
      )}
    </div>
  );
};
