"use client";

import { useEffect } from "react";

/**
 * Locks document body scrolling when a modal or mobile drawer is open.
 */
export function useScrollLock(lock: boolean) {
  useEffect(() => {
    if (!lock) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [lock]);
}
