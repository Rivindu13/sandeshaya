import React from "react";
import Image from "next/image";
import { Ad, AdPlacementSlot } from "../types";
import { AdPlaceholder } from "./AdPlaceholder";

export interface AdBannerProps {
  ad: Ad | null;
  slot: AdPlacementSlot;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({ ad, slot, className = "" }) => {
  if (!ad || !ad.isActive) {
    return <AdPlaceholder slot={slot} className={className} />;
  }

  return (
    <div className={`overflow-hidden rounded-lg border border-border ${className}`}>
      <a
        href={ad.destinationUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block relative w-full h-auto"
      >
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          width={970}
          height={250}
          unoptimized
          className="w-full h-auto object-cover"
        />
      </a>
    </div>
  );
};
