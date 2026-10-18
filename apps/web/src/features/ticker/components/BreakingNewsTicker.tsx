"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { TickerItem } from "../types";

export interface BreakingNewsTickerProps {
  items: TickerItem[];
}

export const BreakingNewsTicker: React.FC<BreakingNewsTickerProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [items.length, isPaused]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  return (
    <div
      role="region"
      aria-label="උණුසුම් පුවත් තීරුව (Breaking News Ticker)"
      aria-live="polite"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="flex items-center h-12 rounded-lg border border-border bg-card px-3 sm:px-4 text-sm shadow-xs overflow-hidden"
    >
      {/* Live Badge */}
      <div className="flex items-center gap-1.5 shrink-0 bg-primary text-primary-foreground font-black text-[11px] uppercase px-2.5 py-1 rounded-xs tracking-wider mr-3 shadow-xs">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        <span>උණුසුම්</span>
      </div>

      {/* Headline Text */}
      <div className="flex-1 overflow-hidden">
        {currentItem.linkUrl ? (
          <Link
            href={currentItem.linkUrl}
            className="text-foreground font-semibold hover:text-primary transition-colors truncate block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            {currentItem.text}
          </Link>
        ) : (
          <span className="text-foreground font-semibold truncate block">
            {currentItem.text}
          </span>
        )}
      </div>

      {/* Controls & Counter */}
      {items.length > 1 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground ml-3 shrink-0">
          <span className="hidden sm:inline font-mono font-medium">
            {currentIndex + 1} / {items.length}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              onClick={handlePrev}
              aria-label="Previous breaking news item"
              className="p-1 hover:text-foreground hover:bg-secondary rounded transition-colors cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={handleNext}
              aria-label="Next breaking news item"
              className="p-1 hover:text-foreground hover:bg-secondary rounded transition-colors cursor-pointer"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
