import React from "react";
import { MediaUploader } from "../components/MediaUploader";
import { MediaLibraryGrid } from "../components/MediaLibraryGrid";
import { MediaAsset } from "../types";

export const MediaLibraryView: React.FC = () => {
  const sampleAssets: MediaAsset[] = [
    {
      id: "media-01",
      objectKey: "processed/parliament-hall.webp",
      rendition: "article",
      mimeType: "image/webp",
      byteSize: 245000,
      width: 1200,
      height: 800,
      creditLine: "Sandeshaya Photo Pool",
      processingStatus: "ready",
      createdAt: "2026-10-14T08:00:00.000Z",
    },
    {
      id: "media-02",
      objectKey: "processed/central-bank-building.webp",
      rendition: "thumbnail",
      mimeType: "image/webp",
      byteSize: 64000,
      width: 400,
      height: 250,
      processingStatus: "ready",
      createdAt: "2026-10-14T07:00:00.000Z",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Media Library & Storage Pipeline
        </h2>
        <p className="text-sm text-muted-foreground">
          Upload and manage high-resolution original images and watermarked public
          renditions.
        </p>
      </div>

      <MediaUploader />

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">
          All Processed Assets
        </h3>
        <MediaLibraryGrid assets={sampleAssets} />
      </div>
    </div>
  );
};
