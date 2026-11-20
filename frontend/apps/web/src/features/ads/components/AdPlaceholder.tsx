import React from "react";
import { AdPlacementSlot } from "../types";

export interface AdPlaceholderProps {
  slot: AdPlacementSlot;
  className?: string;
}

/** Placeholder box size and label for each slot. */
const SLOT_LAYOUT: Partial<Record<AdPlacementSlot, { box: string; label: string }>> = {
  header: { box: "h-20 sm:h-24 w-full", label: "728 × 90 Leaderboard Placement Slot" },
  // 300×600 "half page": full height, at most 300px wide, centred in the column
  "sidebar-tall": {
    box: "h-[600px] w-full max-w-[300px] mx-auto",
    label: "300 × 600 Half Page Placement Slot",
  },
  // 728×90 leaderboard: exact size, centred; shrinks with the screen on phones
  "category-leaderboard": {
    box: "h-[90px] w-full max-w-[728px] mx-auto",
    label: "728 × 90 Leaderboard Placement Slot",
  },
};
const DEFAULT_LAYOUT = {
  box: "h-64 w-full",
  label: "300 × 250 Standard Sidebar Placement Slot",
};

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ slot, className = "" }) => {
  const layout = SLOT_LAYOUT[slot] ?? DEFAULT_LAYOUT;

  return (
    <div
      aria-label={`Advertisement placeholder: ${slot}`}
      className={`relative overflow-hidden rounded-lg border border-dashed border-border bg-muted/30 flex flex-col items-center justify-center p-4 text-center text-muted-foreground transition-colors ${
        layout.box
      } ${className}`}
    >
      <div className="flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
          aria-hidden="true"
        />
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          දැන්වීම් අවකාශය (Ad Space)
        </span>
        <span
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
          aria-hidden="true"
        />
      </div>
      <span className="text-[10px] text-muted-foreground/70 mt-1">{layout.label}</span>
    </div>
  );
};
