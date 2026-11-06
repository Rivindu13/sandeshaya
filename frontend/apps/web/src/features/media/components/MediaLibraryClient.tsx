"use client";

import React, { useState } from "react";
import { MediaAsset } from "../types";
import { MediaUploader } from "./MediaUploader";
import { Badge, EmptyState } from "@/components/ui";

export interface MediaLibraryClientProps {
  initialAssets: MediaAsset[];
}

export const MediaLibraryClient: React.FC<MediaLibraryClientProps> = ({
  initialAssets,
}) => {
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [filterRendition, setFilterRendition] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleUploadComplete = (objectKey: string) => {
    const newAsset: MediaAsset = {
      id: "media-" + Date.now(),
      objectKey,
      rendition: "watermarked",
      mimeType: "image/webp",
      byteSize: 184000,
      width: 1200,
      height: 800,
      creditLine: "Sandeshaya Photo Pool",
      processingStatus: "ready",
      createdAt: new Date().toISOString(),
    };
    setAssets([newAsset, ...assets]);
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesRendition =
      filterRendition === "all" || asset.rendition === filterRendition;
    const matchesSearch =
      asset.objectKey.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.creditLine &&
        asset.creditLine.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRendition && matchesSearch;
  });

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Media Library & Storage Pipeline
          </h2>
          <p className="text-sm text-muted-foreground">
            Upload and manage high-resolution original images and watermarked public
            renditions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Total Assets:</span>
          <Badge variant="brand">{assets.length}</Badge>
        </div>
      </div>

      {/* Cloud Uploader */}
      <MediaUploader onUploadComplete={handleUploadComplete} />

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        {/* Rendition Filter Pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter renditions"
        >
          {[
            { id: "all", label: "All Assets" },
            { id: "watermarked", label: "Watermarked (Public)" },
            { id: "article", label: "Article Standard" },
            { id: "thumbnail", label: "Thumbnails" },
            { id: "original", label: "Originals (Private)" },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={filterRendition === tab.id}
              onClick={() => setFilterRendition(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                filterRendition === tab.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="w-full sm:w-64">
          <input
            type="search"
            placeholder="Search assets by key..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {/* Media Grid */}
      {filteredAssets.length === 0 ? (
        <EmptyState
          title="මාධ්‍ය ගොනු කිසිවක් හමු නොවීය (No Media Assets)"
          description="තෝරාගත් කාණ්ඩය යටතේ කිසිදු ඡායාරූපයක් හමු නොවීය. ඉහත පෝරමය මඟින් නව ඡායාරූපයක් එක් කරන්න."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => {
            const isWatermarked =
              asset.rendition === "watermarked" || asset.rendition === "article";

            return (
              <div
                key={asset.id}
                className="rounded-lg border border-border bg-card overflow-hidden group shadow-xs hover:border-primary/50 transition-all flex flex-col justify-between"
              >
                {/* Visual Thumbnail Area */}
                <div className="h-40 bg-gradient-to-br from-neutral-800 to-neutral-950 flex flex-col items-center justify-center p-3 relative text-center">
                  <span className="text-3xl mb-1 opacity-80">🖼️</span>
                  <span className="text-xs font-mono text-neutral-300 line-clamp-2 px-2">
                    {asset.objectKey.split("/").pop()}
                  </span>

                  {/* Watermark Pill */}
                  {isWatermarked && (
                    <div className="absolute top-2 left-2 flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs">
                      <span>© සන්දේශය</span>
                    </div>
                  )}

                  {/* Processing Status Badge */}
                  <div className="absolute top-2 right-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        asset.processingStatus === "ready"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : asset.processingStatus === "quarantine"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {asset.processingStatus}
                    </span>
                  </div>

                  {asset.width && asset.height && (
                    <div className="absolute bottom-2 right-2 text-[10px] text-neutral-400 font-mono">
                      {asset.width} × {asset.height}
                    </div>
                  )}
                </div>

                {/* Metadata Details */}
                <div className="p-3 text-xs space-y-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground capitalize">
                      {asset.rendition}
                    </span>
                    <span className="text-muted-foreground text-[11px]">
                      {formatBytes(asset.byteSize)}
                    </span>
                  </div>

                  {asset.creditLine && (
                    <div className="text-[11px] text-muted-foreground truncate">
                      📷 {asset.creditLine}
                    </div>
                  )}

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[140px]">
                      {asset.objectKey}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(asset.objectKey)}
                      className="text-primary hover:underline text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      {copiedKey === asset.objectKey ? "Copied!" : "Copy Key"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
