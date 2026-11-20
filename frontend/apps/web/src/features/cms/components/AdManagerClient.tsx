"use client";

import React, { useState } from "react";
import { Ad, AdPlacementSlot } from "../../ads/types";
import { Input, Button, Dialog, Notification, Badge } from "@/components/ui";
import { BannerUploadField } from "./BannerUploadField";

interface PlacementSlotConfig {
  slot: AdPlacementSlot;
  name: string;
  recommendedSize: string;
  description: string;
  currentCampaign: Ad | null;
  stats: {
    impressions: number;
    clicks: number;
    ctr: string;
  };
}

const INITIAL_PLACEMENTS: PlacementSlotConfig[] = [
  {
    slot: "header",
    name: "Top Masthead Leaderboard",
    recommendedSize: "970x250 / 728x90",
    description: "High-impact placement above lead story and main newspaper fold.",
    currentCampaign: {
      id: "ad-01",
      title: "Commercial Bank Digital Banking Campaign",
      placementSlot: "header",
      imageUrl:
        "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=970&q=80",
      destinationUrl: "https://example.com/bank-promo",
      isActive: true,
    },
    stats: {
      impressions: 48500,
      clicks: 1240,
      ctr: "2.56%",
    },
  },
  {
    slot: "sidebar",
    name: "Right Rail Premium Rectangle",
    recommendedSize: "300x250",
    description: "Sticky placement beside trending stories and weather widget.",
    currentCampaign: null,
    stats: {
      impressions: 22100,
      clicks: 430,
      ctr: "1.95%",
    },
  },
  {
    slot: "sidebar-tall",
    name: "Right Rail Half Page",
    recommendedSize: "300x600",
    description: "Tall placement in the homepage right-hand column, below the rectangle ad.",
    currentCampaign: null,
    stats: {
      impressions: 0,
      clicks: 0,
      ctr: "0.00%",
    },
  },
  {
    slot: "category-leaderboard",
    name: "Category Page Leaderboard",
    recommendedSize: "728x90",
    description: "Banner at the top of every category page, above the category title.",
    currentCampaign: null,
    stats: {
      impressions: 0,
      clicks: 0,
      ctr: "0.00%",
    },
  },
  {
    slot: "in-feed",
    name: "In-Feed Article Native Slot",
    recommendedSize: "Responsive (680x150)",
    description: "Integrated inline sponsor card between paragraph 3 and 4 of articles.",
    currentCampaign: {
      id: "ad-03",
      title: "Sri Lanka Telecom Fibre Promotion",
      placementSlot: "in-feed",
      imageUrl:
        "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=680&q=80",
      destinationUrl: "https://example.com/slt-fibre",
      isActive: true,
    },
    stats: {
      impressions: 15400,
      clicks: 580,
      ctr: "3.77%",
    },
  },
  {
    slot: "footer",
    name: "Bottom Footer Leaderboard",
    recommendedSize: "728x90",
    description:
      "Full-width sponsor banner anchored above the bilingual platform footer.",
    currentCampaign: null,
    stats: {
      impressions: 9800,
      clicks: 110,
      ctr: "1.12%",
    },
  },
];

export const AdManagerClient: React.FC = () => {
  const [placements, setPlacements] = useState<PlacementSlotConfig[]>(INITIAL_PLACEMENTS);
  const [editingSlot, setEditingSlot] = useState<PlacementSlotConfig | null>(null);
  const [title, setTitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageObjectKey, setImageObjectKey] = useState<string | null>(null);
  const [isBannerUploading, setIsBannerUploading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleOpenEdit = (placement: PlacementSlotConfig) => {
    setEditingSlot(placement);
    if (placement.currentCampaign) {
      setTitle(placement.currentCampaign.title);
      setDestinationUrl(placement.currentCampaign.destinationUrl);
      setImageUrl(placement.currentCampaign.imageUrl);
      setImageObjectKey(placement.currentCampaign.imageObjectKey ?? null);
      setIsActive(placement.currentCampaign.isActive);
    } else {
      setTitle("");
      setDestinationUrl("https://");
      setImageUrl("");
      setImageObjectKey(null);
      setIsActive(true);
    }
    setIsBannerUploading(false);
  };

  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot || !title.trim() || !destinationUrl.trim() || isBannerUploading) return;

    const updatedCampaign: Ad = {
      id: editingSlot.currentCampaign?.id || "ad-" + Date.now(),
      title: title.trim(),
      placementSlot: editingSlot.slot,
      imageUrl:
        imageUrl.trim() ||
        "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80",
      imageObjectKey,
      destinationUrl: destinationUrl.trim(),
      isActive,
    };

    setPlacements((prev) =>
      prev.map((p) =>
        p.slot === editingSlot.slot
          ? {
              ...p,
              currentCampaign: updatedCampaign,
            }
          : p
      )
    );

    setEditingSlot(null);
    setNotification({
      type: "success",
      message: `Advertisement for "${editingSlot.name}" updated successfully.`,
    });
  };

  const handleToggleActive = (slot: AdPlacementSlot) => {
    setPlacements((prev) =>
      prev.map((p) => {
        if (p.slot === slot && p.currentCampaign) {
          const nextActive = !p.currentCampaign.isActive;
          return {
            ...p,
            currentCampaign: {
              ...p.currentCampaign,
              isActive: nextActive,
            },
          };
        }
        return p;
      })
    );
  };

  const handleRemoveCampaign = (slot: AdPlacementSlot) => {
    setPlacements((prev) =>
      prev.map((p) => (p.slot === slot ? { ...p, currentCampaign: null } : p))
    );
    setNotification({
      type: "success",
      message: "Campaign unassigned from slot. Fallback placeholder restored.",
    });
  };

  const totalImpressions = placements.reduce((acc, p) => acc + p.stats.impressions, 0);
  const totalClicks = placements.reduce((acc, p) => acc + p.stats.clicks, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Advertisement Campaign Manager
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage sponsor placements, banner assets, active states, and impression
            tracking.
          </p>
        </div>
      </div>

      {notification && (
        <Notification
          variant={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Total Impressions
          </span>
          <div className="text-2xl font-black text-foreground mt-1">
            {totalImpressions.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Total Clicks
          </span>
          <div className="text-2xl font-black text-primary mt-1">
            {totalClicks.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Active Placements
          </span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {placements.filter((p) => p.currentCampaign?.isActive).length} /{" "}
            {placements.length}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">
            Avg Click Rate (CTR)
          </span>
          <div className="text-2xl font-black text-foreground mt-1">
            {((totalClicks / (totalImpressions || 1)) * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Placement Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {placements.map((p) => {
          const hasCampaign = !!p.currentCampaign;
          const isLive = hasCampaign && p.currentCampaign?.isActive;

          return (
            <div
              key={p.slot}
              className="rounded-lg border border-border bg-card p-5 space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-foreground">{p.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {p.description}
                    </p>
                  </div>
                  <Badge variant={isLive ? "brand" : "default"}>{p.slot}</Badge>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Standard Dimension:</span>
                  <strong className="text-foreground font-mono">
                    {p.recommendedSize}
                  </strong>
                </div>

                {/* Banner Status Card */}
                <div className="mt-4 p-3 rounded-md bg-secondary/50 border border-border/80 space-y-2">
                  {hasCampaign ? (
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground truncate">
                          {p.currentCampaign?.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isLive
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {isLive ? "Active" : "Paused"}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground truncate">
                        Link: {p.currentCampaign?.destinationUrl}
                      </div>

                      {/* Small visual thumbnail */}
                      {p.currentCampaign?.imageUrl && (
                        <div className="mt-2 h-16 w-full rounded overflow-hidden bg-muted relative border border-border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.currentCampaign.imageUrl}
                            alt={p.currentCampaign.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-1 right-1 text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded">
                            Preview
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground italic py-2 text-center">
                      No active sponsor campaign. Showing Sandeshaya platform placeholder.
                    </div>
                  )}
                </div>

                {/* Stats Bar */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs py-2 border-t border-border/60">
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">
                      Views
                    </span>
                    <strong className="text-foreground">
                      {p.stats.impressions.toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">
                      Clicks
                    </span>
                    <strong className="text-foreground">{p.stats.clicks}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">
                      CTR
                    </span>
                    <strong className="text-primary">{p.stats.ctr}</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(p)}
                  className="text-primary font-semibold hover:underline cursor-pointer"
                >
                  {hasCampaign ? "Edit Campaign" : "+ Assign Campaign"}
                </button>

                {hasCampaign && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p.slot)}
                      className="text-muted-foreground hover:text-foreground font-medium cursor-pointer"
                    >
                      {isLive ? "Pause" : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveCampaign(p.slot)}
                      className="text-destructive hover:underline font-semibold cursor-pointer"
                    >
                      Unassign
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit / Assign Modal Dialog */}
      {editingSlot && (
        <Dialog
          isOpen={true}
          onClose={() => setEditingSlot(null)}
          title={`Configure Placement: ${editingSlot.name}`}
          description={`Recommended banner dimensions: ${editingSlot.recommendedSize}`}
        >
          <form onSubmit={handleSaveCampaign} className="space-y-4 pt-2">
            <Input
              label="Campaign Sponsor Title"
              placeholder="e.g. Bank of Ceylon Festive Loans"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <Input
              label="Destination Landing Page URL"
              type="url"
              placeholder="https://example.com/landing-page"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              required
            />

            {/* Banner: drag & drop / choose from a folder, or paste a URL */}
            <BannerUploadField
              imageUrl={imageUrl}
              recommendedSize={editingSlot.recommendedSize}
              onUploadingChange={setIsBannerUploading}
              onChange={(url, key) => {
                setImageUrl(url);
                setImageObjectKey(key);
              }}
            />

            <Input
              label="Or paste a banner image URL"
              type="url"
              placeholder="https://images.unsplash.com/... or /cdn/media/..."
              // An uploaded banner has a local preview URL; keep that out of this box.
              value={imageUrl.startsWith("blob:") ? "" : imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImageObjectKey(null);
              }}
            />

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-input text-primary focus:ring-primary"
              />
              <span className="text-sm font-semibold text-foreground">
                Activate campaign immediately on public site
              </span>
            </label>

            <div className="pt-4 border-t border-border flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingSlot(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isBannerUploading}>
                Save & Apply Placement
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};
