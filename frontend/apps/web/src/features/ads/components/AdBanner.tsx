import React from "react";
import Image from "next/image";
import { Ad, AdPlacementSlot } from "../types";
import { AdPlaceholder } from "./AdPlaceholder";

export interface AdBannerProps {
  ad: Ad | null;
  slot: AdPlacementSlot;
  className?: string;
}

/** Image size each slot's creative is drawn at (width × height). */
const SLOT_IMAGE_SIZE: Partial<
  Record<AdPlacementSlot, { width: number; height: number }>
> = {
  sidebar: { width: 300, height: 250 },
  "category-leaderboard": { width: 728, height: 90 },
  "sidebar-tall": { width: 300, height: 600 },
};

export const AdBanner: React.FC<AdBannerProps> = ({ ad, slot, className = "" }) => {
  if (!ad || !ad.isActive) {
    return <AdPlaceholder slot={slot} className={className} />;
  }

  const size = SLOT_IMAGE_SIZE[slot] ?? { width: 970, height: 250 };
  const isTall = slot === "sidebar-tall";
  const isLeaderboard = slot === "category-leaderboard";

  return (
    <div
      className={`overflow-hidden rounded-lg border border-border ${
        isTall ? "max-w-[300px] mx-auto" : isLeaderboard ? "max-w-[728px] mx-auto" : ""
      } ${className}`}
    >
      <a
        href={ad.destinationUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block relative w-full h-auto"
      >
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          width={size.width}
          height={size.height}
          unoptimized
          className="w-full h-auto object-cover"
        />
      </a>
    </div>
  );
};
