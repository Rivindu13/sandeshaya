import React from "react";
import { AdPlacementSlot } from "../types";

export interface AdPlaceholderProps {
  slot: AdPlacementSlot;
  className?: string;
}

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ slot, className = "" }) => {
  const isHeader = slot === "header";

  return (
    <div
      aria-label={`Advertisement placeholder: ${slot}`}
      className={`relative overflow-hidden rounded-lg border border-dashed border-border bg-muted/30 flex flex-col items-center justify-center p-4 text-center text-muted-foreground transition-colors ${
        isHeader ? "h-20 sm:h-24 w-full" : "h-64 w-full"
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
      <span className="text-[10px] text-muted-foreground/70 mt-1">
        {isHeader
          ? "728 × 90 Leaderboard Placement Slot"
          : "300 × 250 Standard Sidebar Placement Slot"}
      </span>
    </div>
  );
};
