"use client";

import React, { useEffect, useRef } from "react";

/**
 * Reports an ad impression once the ad is at least half on screen (so ads
 * further down the page that nobody scrolls to aren't counted). The backend
 * also counts each browser only once per 30 minutes.
 */
export const AdImpression: React.FC<{ adId: string; children: React.ReactNode; className?: string }> = ({
  adId,
  children,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let sent = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (sent || !entries.some((e) => e.isIntersecting)) return;
        sent = true;
        observer.disconnect();
        const url = `/api/ads/${adId}/impression`;
        if (!navigator.sendBeacon?.(url)) {
          void fetch(url, { method: "POST", keepalive: true }).catch(() => {});
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [adId]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
