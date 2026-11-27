"use client";

import React, { useState, useTransition } from "react";
import { Badge, Button, EmptyState, Notification } from "@/components/ui";
import { MediaUploader } from "./MediaUploader";
import { deleteMediaAsset } from "../actions/mediaActions";
import type { MediaAsset } from "../types";

export interface MediaLibraryClientProps {
  initialAssets: MediaAsset[];
  /** Editors may delete only their own uploads; the Admin may delete any. */
  currentUserName?: string;
  isAdmin?: boolean;
}

type Filter = "all" | "used" | "unused";

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const MediaLibraryClient: React.FC<MediaLibraryClientProps> = ({
  initialAssets,
  currentUserName,
  isAdmin = false,
}) => {
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [filter, setFilter] = useState<Filter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  const handleCopyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked: the key is visible on the card anyway.
    }
  };

  const handleDelete = (asset: MediaAsset) => {
    setMessage(null);
    startDeleting(async () => {
      const res = await deleteMediaAsset({ id: asset.id });
      if (res.success) {
        setAssets((list) => list.filter((a) => a.id !== asset.id));
        setMessage({ type: "success", text: "Photo deleted." });
      } else {
        setMessage({ type: "error", text: res.error || "Could not delete the photo." });
      }
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredAssets = assets.filter((asset) => {
    const matchesFilter =
      filter === "all" || (filter === "used" ? asset.inUse : !asset.inUse);
    const matchesSearch =
      !q ||
      (asset.originalFilename ?? "").toLowerCase().includes(q) ||
      (asset.creditLine ?? "").toLowerCase().includes(q) ||
      (asset.uploadedBy ?? "").toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const counts = {
    all: assets.length,
    used: assets.filter((a) => a.inUse).length,
    unused: assets.filter((a) => !a.inUse).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Media Library</h2>
          <p className="text-sm text-muted-foreground">
            Photos uploaded for articles. Each upload is checked, cleaned of hidden data and
            resized for the web; originals are kept privately.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Photos:</span>
          <Badge variant="brand">{assets.length}</Badge>
        </div>
      </div>

      <MediaUploader
        onUploadComplete={(asset) => {
          setAssets((list) => [asset, ...list]);
          setMessage(null);
        }}
      />

      {message && (
        <Notification variant={message.type} message={message.text} onClose={() => setMessage(null)} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter photos">
          {(
            [
              { id: "all", label: "All Photos" },
              { id: "used", label: "Used in Articles" },
              { id: "unused", label: "Not Used" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <input
            type="search"
            placeholder="Search by file name, credit or uploader..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      {filteredAssets.length === 0 ? (
        <EmptyState
          title="මාධ්‍ය ගොනු කිසිවක් හමු නොවීය (No Photos)"
          description={
            assets.length === 0
              ? "තවම ඡායාරූප උඩුගත කර නැත. ඉහත පෝරමය මඟින් පළමු ඡායාරූපය එක් කරන්න."
              : "තෝරාගත් සෙවුම යටතේ කිසිදු ඡායාරූපයක් හමු නොවීය."
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => {
            const canDelete = !asset.inUse && (isAdmin || asset.uploadedBy === currentUserName);
            return (
              <div
                key={asset.id}
                className="rounded-lg border border-border bg-card overflow-hidden shadow-xs flex flex-col"
                data-testid="media-card"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- already a small processed thumbnail */}
                <img
                  src={asset.thumbnailUrl}
                  alt={asset.originalFilename ?? "Uploaded photo"}
                  loading="lazy"
                  className="h-40 w-full object-cover bg-muted"
                />
                <div className="p-3 space-y-2 text-xs flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-foreground truncate" title={asset.originalFilename ?? ""}>
                      {asset.originalFilename ?? "Untitled photo"}
                    </span>
                    {asset.inUse ? (
                      <Badge variant="success">In use</Badge>
                    ) : (
                      <Badge variant="outline">Not used</Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground">
                    {asset.width} × {asset.height} · {formatBytes(asset.byteSize)}
                  </div>
                  {asset.creditLine && <div className="text-muted-foreground">📷 {asset.creditLine}</div>}
                  {asset.uploadedBy && (
                    <div className="text-muted-foreground">Uploaded by {asset.uploadedBy}</div>
                  )}
                  <div className="mt-auto pt-2 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleCopyKey(asset.objectKey)}>
                      {copiedKey === asset.objectKey ? "Copied!" : "Copy reference"}
                    </Button>
                    <a
                      href={asset.downloadUrl}
                      className="inline-flex items-center px-2 text-xs font-semibold text-primary hover:underline"
                    >
                      Watermarked copy
                    </a>
                    {canDelete && (
                      <Button size="sm" variant="ghost" disabled={isDeleting} onClick={() => handleDelete(asset)}>
                        Delete
                      </Button>
                    )}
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
