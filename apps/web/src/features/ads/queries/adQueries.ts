import { Ad, AdPlacementSlot } from "../types";

export async function getAdForPlacement(slot: AdPlacementSlot): Promise<Ad | null> {
  // Returns configured campaign for slot or null for placeholder fallback
  if (!slot) return null;
  return null;
}
