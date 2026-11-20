/**
 * Ad placements on the site.
 * - "sidebar": 300×250 rectangle at the top of the right-hand column
 * - "sidebar-tall": 300×600 half-page ad below it
 * - "category-leaderboard": 728×90 banner at the top of each category page
 */
export type AdPlacementSlot =
  "header" | "sidebar" | "sidebar-tall" | "category-leaderboard" | "in-feed" | "footer";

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
