/**
 * Ad placements on the site (must match backend/app/models/ad.py):
 * - "header": homepage, above the lead story
 * - "sidebar": 300×250 at the top of the homepage right column
 * - "sidebar-tall": 300×600 half-page below it
 * - "category-leaderboard": 728×90 at the top of each category page
 * - "in-feed": inside articles, after the 3rd paragraph
 * - "footer": above the site footer on every page
 * - "popup": homepage pop-up, at most once a day per browser
 */
export type AdPlacementSlot =
  | "header"
  | "sidebar"
  | "sidebar-tall"
  | "category-leaderboard"
  | "in-feed"
  | "footer"
  | "popup";

/** A campaign as readers get it. */
export interface Ad {
  id: string;
  title: string;
  placementSlot: AdPlacementSlot;
  imageUrl: string;
  /** Storage key of an uploaded banner (set when the banner was uploaded in the CMS). */
  imageObjectKey?: string | null;
  destinationUrl: string;
  isActive: boolean;
}

/** What GET /api/v1/ads returns. */
export interface PublicAd {
  id: string;
  slot: AdPlacementSlot;
  title: string;
  imageUrl: string;
  destinationUrl: string;
}

/** A placement's campaign in the CMS. */
export interface CmsAd {
  id: string;
  slot: AdPlacementSlot;
  title: string;
  imageUrl: string;
  imageObjectKey: string | null;
  externalImageUrl: string | null;
  destinationUrl: string;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  status: "live" | "paused" | "scheduled" | "ended";
  impressions: number;
  clicks: number;
  updatedBy: string | null;
  updatedAt: string;
}
