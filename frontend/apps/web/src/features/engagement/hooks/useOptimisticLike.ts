"use client";

import { useState, useTransition } from "react";
import { setArticleLike } from "../actions/engagementActions";

/**
 * Like state for one article. The button changes immediately, then takes
 * the server's confirmed count (or goes back if the request fails).
 */
export function useOptimisticLike(
  articleSlug: string,
  initialCount: number = 0,
  initialLiked: boolean = false
) {
  const [state, setState] = useState({ liked: initialLiked, count: initialCount });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggle = () => {
    const before = state;
    const nextLiked = !before.liked;
    setError(null);
    setState({ liked: nextLiked, count: Math.max(0, before.count + (nextLiked ? 1 : -1)) });

    startTransition(async () => {
      const res = await setArticleLike({ articleSlug, liked: nextLiked });
      if (res.success && res.data) {
        setState({ liked: res.data.liked, count: res.data.likeCount });
      } else {
        setState(before);
        setError(res.error || "Could not save your like.");
      }
    });
  };

  return { liked: state.liked, count: state.count, toggle, isPending, error };
}
