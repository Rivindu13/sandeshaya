import React from "react";
import Image from "next/image";
import { Ad, AdPlacementSlot } from "../types";
import { AdPlaceholder } from "./AdPlaceholder";
import { AdImpression } from "./AdImpression";

export interface AdBannerProps {
  ad: Ad | null;
  slot: AdPlacementSlot;
  className?: string;
}

/** Image size each slot's creative is drawn at (width × height). */
const SLOT_IMAGE_SIZE: Partial<Record<AdPlacementSlot, { width: number; height: number }>> = {
  sidebar: { width: 300, height: 250 },
  "category-leaderboard": { width: 728, height: 90 },
  "sidebar-tall": { width: 300, height: 600 },
  "in-feed": { width: 680, height: 150 },
  footer: { width: 728, height: 90 },
  popup: { width: 600, height: 500 },
};

/** Click link: counts the click, then redirects to the advertiser. */
export const adClickHref = (ad: Ad) => `/ads/${ad.id}/click`;

export const AdBanner: React.FC<AdBannerProps> = ({ ad, slot, className = "" }) => {
  if (!ad || !ad.isActive) {
    // Empty placements: a labelled box while developing; nothing on the live site.
    return process.env.NODE_ENV === "production" ? null : <AdPlaceholder slot={slot} className={className} />;
  }

  const size = SLOT_IMAGE_SIZE[slot] ?? { width: 970, height: 250 };
  const narrow = slot === "sidebar-tall" || slot === "sidebar";
  const leaderboard = slot === "category-leaderboard" || slot === "footer";

  return (
    <AdImpression
      adId={ad.id}
      className={`overflow-hidden rounded-lg border border-border ${
        narrow ? "max-w-[300px] mx-auto" : leaderboard ? "max-w-[728px] mx-auto" : ""
      } ${className}`}
    >
      <a
        href={adClickHref(ad)}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block relative w-full h-auto"
        aria-label={`Advertisement: ${ad.title}`}
        data-testid={`ad-${slot}`}
      >
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          width={size.width}
          height={size.height}
          unoptimized
          className="w-full h-auto object-cover"
        />
        <span className="absolute top-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/90">
          දැන්වීම · Ad
        </span>
      </a>
    </AdImpression>
  );
};
