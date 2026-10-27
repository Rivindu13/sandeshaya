import React from "react";
import { MediaLibraryClient } from "../components/MediaLibraryClient";
import { MediaAsset } from "../types";

export const MediaLibraryView: React.FC = () => {
  const sampleAssets: MediaAsset[] = [
    {
      id: "media-01",
      objectKey: "public/processed/parliament-hall-watermarked.webp",
      rendition: "watermarked",
      mimeType: "image/webp",
      byteSize: 245000,
      width: 1200,
      height: 800,
      creditLine: "සන්දේශය ඡායාරූප අංශය",
      processingStatus: "ready",
      createdAt: "2026-10-14T08:00:00.000Z",
    },
    {
      id: "media-02",
      objectKey: "public/processed/central-bank-building.webp",
      rendition: "article",
      mimeType: "image/webp",
      byteSize: 185000,
      width: 800,
      height: 533,
      creditLine: "ශ්‍රී ලංකා මහ බැංකු මාධ්‍ය ඒකකය",
      processingStatus: "ready",
      createdAt: "2026-10-14T07:30:00.000Z",
    },
    {
      id: "media-03",
      objectKey: "public/thumbnails/cricket-stadium.webp",
      rendition: "thumbnail",
      mimeType: "image/webp",
      byteSize: 64000,
      width: 400,
      height: 250,
      creditLine: "ක්‍රීඩා ඡායාරූප ශිල්පී සංගමය",
      processingStatus: "ready",
      createdAt: "2026-10-14T07:00:00.000Z",
    },
    {
      id: "media-04",
      objectKey: "private/originals/presidential-summit-raw.cr3",
      rendition: "original",
      mimeType: "image/x-canon-cr3",
      byteSize: 34500000,
      width: 6000,
      height: 4000,
      creditLine: "Internal Newsroom Vault",
      processingStatus: "quarantine",
      createdAt: "2026-10-14T06:15:00.000Z",
    },
  ];

  return <MediaLibraryClient initialAssets={sampleAssets} />;
};
