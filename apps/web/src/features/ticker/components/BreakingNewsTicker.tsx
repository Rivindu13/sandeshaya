"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { TickerItem } from "../types";

export interface BreakingNewsTickerProps {
  items: TickerItem[];
}

export const BreakingNewsTicker: React.FC<BreakingNewsTickerProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (!items || items.length === 0) return null;

  const currentItem = items[currentIndex];

  return (
    <div className="flex items-center rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-xs overflow-hidden">
      <div className="flex items-center gap-1.5 shrink-0 bg-primary text-primary-foreground font-black text-xs uppercase px-2.5 py-1 rounded-sm tracking-wider mr-3">
        <span className="inline-block h-2 w-2 rounded-full bg-white animate-ping" />
        උණුසුම් පුවත්
      </div>

      <div className="flex-1 overflow-hidden">
        {currentItem.linkUrl ? (
          <Link
            href={currentItem.linkUrl}
            className="text-foreground font-medium hover:text-primary transition-colors truncate block"
          >
            {currentItem.text}
          </Link>
        ) : (
          <span className="text-foreground font-medium truncate block">
            {currentItem.text}
          </span>
        )}
      </div>

      {items.length > 1 && (
        <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground ml-3 shrink-0">
          <span>
            {currentIndex + 1} / {items.length}
          </span>
        </div>
      )}
    </div>
  );
};
