import { cache } from "react";
import { apiFetch } from "@/lib/api-client";
import type { Ad, AdPlacementSlot, CmsAd, PublicAd } from "../types";

/**
 * Campaigns showing right now, one request per page (shared by every slot).
 * If the backend is down, no ads show and the page still works.
 */
const getLiveAds = cache(async (): Promise<PublicAd[]> => {
  try {
    return await apiFetch<PublicAd[]>("/api/v1/ads");
  } catch (error) {
    console.error("[ads] request failed:", error);
    return [];
  }
});

export async function getAdForPlacement(slot: AdPlacementSlot): Promise<Ad | null> {
  const ad = (await getLiveAds()).find((a) => a.slot === slot);
  return ad
    ? {
        id: ad.id,
        title: ad.title,
        placementSlot: ad.slot,
        imageUrl: ad.imageUrl,
        destinationUrl: ad.destinationUrl,
        isActive: true,
      }
    : null;
}

/** Every placement's campaign with stats, for the CMS (needs "ads.manage"). */
export async function getCmsAds(token: string): Promise<CmsAd[]> {
  return apiFetch<CmsAd[]>("/api/v1/cms/ads", { token });
}
