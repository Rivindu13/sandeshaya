"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { TickerItem } from "../types";

export interface BreakingNewsTickerProps {
  items: TickerItem[];
}

/** Scroll speed of the headline strip, in pixels per second. */
const SCROLL_SPEED_PX_PER_SEC = 70;

/**
 * Breaking news bar: the headlines enter from the right edge, then keep
 * repeating in one unbroken line (headline 1, 2, 3, 1, 2, 3, ...) moving
 * right to left. Hovering or focusing a headline pauses the scroll.
 *
 * The strip holds two identical copies of the headlines. The loop moves it
 * left by exactly one copy, at which point the second copy sits where the
 * first one started, so the restart is invisible.
 */
export const BreakingNewsTicker: React.FC<BreakingNewsTickerProps> = ({ items }) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  // Keep a constant reading speed no matter how long the headlines are or
  // how wide the bar is.
  useEffect(() => {
    const viewport = viewportRef.current;
    const copy = copyRef.current;
    if (!viewport || !copy) return;

    const updateTiming = () => {
      const enterSeconds = viewport.clientWidth / SCROLL_SPEED_PX_PER_SEC;
      const loopSeconds = Math.max(copy.offsetWidth / SCROLL_SPEED_PX_PER_SEC, 10);
      viewport.style.setProperty("--ticker-enter-duration", `${enterSeconds}s`);
      viewport.style.setProperty("--ticker-loop-duration", `${loopSeconds}s`);
    };

    updateTiming();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateTiming);
    observer.observe(viewport);
    observer.observe(copy);
    return () => observer.disconnect();
  }, [items]);

  if (!items || items.length === 0) return null;

  // One copy of the headlines. Every headline is followed by a separator, so
  // the gap between the last and the first headline matches all the others.
  const renderCopy = (isDuplicate: boolean) =>
    items.map((item) => (
      <React.Fragment key={item.id}>
        {item.linkUrl ? (
          <Link
            href={item.linkUrl}
            tabIndex={isDuplicate ? -1 : undefined}
            className="shrink-0 text-foreground font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {item.text}
          </Link>
        ) : (
          <span className="shrink-0 text-foreground font-semibold">{item.text}</span>
        )}
        <span
          className="mx-10 sm:mx-14 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
          aria-hidden="true"
        />
      </React.Fragment>
    ));

  return (
    <div
      role="region"
      aria-label="උණුසුම් පුවත් තීරුව (Breaking News Ticker)"
      className="flex items-center h-12 rounded-lg border border-border bg-card text-sm shadow-xs overflow-hidden"
    >
      {/* Live Badge: full-height red tab with an arrow point on the right */}
      <div
        className="relative z-10 flex items-center gap-1.5 shrink-0 self-stretch bg-primary text-primary-foreground font-black text-xs uppercase pl-3 sm:pl-4 pr-6 tracking-wider"
        style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)" }}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        <span className="whitespace-nowrap">උණුසුම් පුවත්</span>
      </div>

      {/* Scrolling headlines */}
      <div ref={viewportRef} className="ticker-viewport relative flex-1 self-stretch overflow-hidden">
        <div className="ticker-enter h-full">
          <div className="ticker-track flex h-full items-center whitespace-nowrap">
            <div ref={copyRef} className="flex shrink-0 items-center">
              {renderCopy(false)}
            </div>
            <div className="flex shrink-0 items-center" aria-hidden="true">
              {renderCopy(true)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
