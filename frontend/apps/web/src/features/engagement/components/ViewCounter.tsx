"use client";

import React, { useEffect, useRef, useState } from "react";
import { recordView } from "../actions/engagementActions";

export interface ViewCounterProps {
  articleSlug: string;
  /** Views before this visit (from the server). */
  initialViewCount: number;
}

/**
 * "Views" tag shown next to the like (මනාප) button on an article page.
 * Opening the page counts as one view: the count is sent to the server once
 * when the page mounts, and the tag then shows the updated total.
 */
export const ViewCounter: React.FC<ViewCounterProps> = ({ articleSlug, initialViewCount }) => {
  const [count, setCount] = useState(initialViewCount);
  // React may run effects twice in development; only count this visit once.
  const recordedFor = useRef<string | null>(null);

  useEffect(() => {
    if (recordedFor.current === articleSlug) return;
    recordedFor.current = articleSlug;

    recordView({ articleSlug }).then((res) => {
      if (res.success && res.data) setCount(res.data.viewCount);
    });
  }, [articleSlug]);

  return (
    <span
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-sm font-semibold text-muted-foreground"
      aria-label={`${count.toLocaleString("en-US")} views`}
      data-testid="view-counter"
    >
      <svg
        className="h-4 w-4"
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
      <span aria-hidden="true">{count.toLocaleString("en-US")}</span>
      <span aria-hidden="true">Views</span>
    </span>
  );
};
