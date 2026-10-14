export type AdPlacementSlot = "header" | "sidebar" | "in-feed" | "footer";

export interface Ad {
  id: string;
  title: string;
  placementSlot: AdPlacementSlot;
  imageUrl: string;
  destinationUrl: string;
  isActive: boolean;
}
