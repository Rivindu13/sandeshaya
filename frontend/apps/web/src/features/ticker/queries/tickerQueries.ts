import { apiFetch } from "@/lib/api-client";
import type { CmsTickerItem, TickerItem } from "../types";

/**
 * Live alerts for the public site, highest priority first. Paused and
 * expired alerts are left out by the backend. If the backend is down the
 * ticker simply doesn't show, rather than breaking the page.
 */
export async function getActiveTickerItems(): Promise<TickerItem[]> {
  try {
    return await apiFetch<TickerItem[]>("/api/v1/ticker");
  } catch (error) {
    console.error("[ticker] request failed:", error);
    return [];
  }
}

/** Every alert with its status, for the CMS manager (needs "ticker.manage"). */
export async function getCmsTickerItems(token: string): Promise<CmsTickerItem[]> {
  return apiFetch<CmsTickerItem[]>("/api/v1/cms/ticker", { token });
}
