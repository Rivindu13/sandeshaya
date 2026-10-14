import React from "react";
import { AdPlacementSlot } from "../types";

export interface AdPlaceholderProps {
  slot: AdPlacementSlot;
  className?: string;
}

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ slot, className = "" }) => {
  return (
    <div
      className={`border border-dashed border-border bg-muted/40 rounded-lg flex flex-col items-center justify-center p-4 text-center text-xs text-muted-foreground ${className}`}
    >
      <span className="font-semibold uppercase tracking-wider text-[10px]">
        දැන්වීම් අවකාශය (Ad Space)
      </span>
      <span className="text-[11px] mt-1">ස්ථානය: {slot}</span>
    </div>
  );
};
