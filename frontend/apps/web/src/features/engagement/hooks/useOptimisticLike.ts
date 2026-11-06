"use client";

import { useOptimistic, startTransition } from "react";
import { LikeState } from "../types";
import { toggleArticleLike } from "../actions/engagementActions";

export function useOptimisticLike(articleSlug: string, initialCount: number = 0) {
  const [optimisticState, setOptimisticState] = useOptimistic(
    { liked: false, count: initialCount },
    (state: LikeState, newLiked: boolean) => ({
      liked: newLiked,
      count: newLiked ? state.count + 1 : Math.max(0, state.count - 1),
    })
  );

  const toggle = async () => {
    const nextLiked = !optimisticState.liked;
    startTransition(async () => {
      setOptimisticState(nextLiked);
      await toggleArticleLike({ articleSlug, increment: nextLiked });
    });
  };

  return {
    liked: optimisticState.liked,
    count: optimisticState.count,
    toggle,
  };
}
