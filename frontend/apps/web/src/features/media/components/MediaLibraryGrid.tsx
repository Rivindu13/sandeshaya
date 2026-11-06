import React from "react";
import { MediaAsset } from "../types";

export interface MediaLibraryGridProps {
  assets: MediaAsset[];
}

export const MediaLibraryGrid: React.FC<MediaLibraryGridProps> = ({ assets }) => {
  if (assets.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        No media assets found in library. Upload images using the form above.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {assets.map((asset) => (
        <div
          key={asset.id}
          className="rounded-lg border border-border bg-card overflow-hidden group shadow-xs"
        >
          <div className="h-32 bg-muted flex items-center justify-center text-xs text-muted-foreground p-2 text-center break-all">
            {asset.objectKey}
          </div>
          <div className="p-2 text-[11px] text-muted-foreground border-t border-border">
            <span className="font-semibold block truncate text-foreground">
              {asset.rendition}
            </span>
            <span>{asset.mimeType}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
