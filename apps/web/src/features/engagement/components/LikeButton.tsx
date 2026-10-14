"use client";

import React from "react";
import { useOptimisticLike } from "../hooks/useOptimisticLike";

export interface LikeButtonProps {
  articleSlug: string;
  initialLikeCount?: number;
}

export const LikeButton: React.FC<LikeButtonProps> = ({
  articleSlug,
  initialLikeCount = 0,
}) => {
  const { liked, count, toggle } = useOptimisticLike(articleSlug, initialLikeCount);

  return (
    <button
      onClick={toggle}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all cursor-pointer ${
        liked
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary"
      }`}
      aria-label="Like this article"
    >
      <span className={`text-base transition-transform ${liked ? "scale-125" : ""}`}>
        {liked ? "❤️" : "🤍"}
      </span>
      <span>{count}</span>
      <span className="hidden sm:inline">මනාප</span>
    </button>
  );
};
