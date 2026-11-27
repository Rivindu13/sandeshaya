"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { Ad } from "../types";
import { AdImpression } from "./AdImpression";

const STORAGE_KEY = "sandeshaya-popup-seen";

/** Today's date in Sri Lanka, e.g. "2026-11-20" (so "once a day" means a local day). */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());

/**
 * Homepage pop-up ad: appears a moment after the page loads, at most once a
 * day per browser, and closes with ×, Escape or a click outside it.
 */
export const AdPopup: React.FC<{ ad: Ad }> = ({ ad }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage blocked: still show it, just not remembered.
    }
    if (seen === `${ad.id}:${today()}`) return;
    const timer = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(timer);
  }, [ad.id]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, `${ad.id}:${today()}`);
    } catch {
      // ignore
    }
  }, [ad.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Advertisement: ${ad.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={close}
      data-testid="ad-popup"
    >
      <div className="relative max-w-[600px] w-full" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={close}
          aria-label="Close advertisement"
          className="absolute -top-3 -right-3 z-10 h-9 w-9 rounded-full bg-card border border-border text-lg font-bold text-foreground shadow-md cursor-pointer"
        >
          ×
        </button>
        <AdImpression adId={ad.id} className="overflow-hidden rounded-xl border border-border shadow-2xl">
          <a href={`/ads/${ad.id}/click`} target="_blank" rel="noopener noreferrer sponsored" onClick={close}>
            {/* eslint-disable-next-line @next/next/no-img-element -- advertiser creative, shown as supplied */}
            <img src={ad.imageUrl} alt={ad.title} className="w-full h-auto" />
          </a>
        </AdImpression>
        <p className="mt-2 text-center text-[11px] text-white/80">දැන්වීම · Advertisement</p>
      </div>
    </div>
  );
};
