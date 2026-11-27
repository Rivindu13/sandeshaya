"use client";

import React from "react";
import { useOptimisticLike } from "../hooks/useOptimisticLike";

export interface LikeButtonProps {
  articleSlug: string;
  initialLikeCount?: number;
  /** Whether this browser already liked the article (from the server). */
  initialLiked?: boolean;
}

export const LikeButton: React.FC<LikeButtonProps> = ({
  articleSlug,
  initialLikeCount = 0,
  initialLiked = false,
}) => {
  const { liked, count, toggle, isPending, error } = useOptimisticLike(
    articleSlug,
    initialLikeCount,
    initialLiked
  );

  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={toggle}
        disabled={isPending}
        aria-pressed={liked}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all cursor-pointer disabled:cursor-wait ${
          liked
            ? "border-primary bg-primary/10 text-primary"
            : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary"
        }`}
        aria-label={liked ? "Unlike this article" : "Like this article"}
        data-testid="like-button"
      >
        <span className={`text-base transition-transform ${liked ? "scale-125" : ""}`} aria-hidden="true">
          {liked ? "❤️" : "🤍"}
        </span>
        <span data-testid="like-count">{count}</span>
        <span className="hidden sm:inline">මනාප</span>
      </button>
      {error && (
        <span role="alert" className="mt-1 text-[11px] text-destructive">
          {error}
        </span>
      )}
    </span>
  );
};
