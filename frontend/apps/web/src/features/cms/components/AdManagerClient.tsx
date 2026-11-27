"use client";

import React, { useState, useTransition } from "react";
import type { AdPlacementSlot, CmsAd } from "../../ads/types";
import { Input, Button, Dialog, Notification, Badge } from "@/components/ui";
import { BannerUploadField } from "./BannerUploadField";
import { removeAdCampaign, saveAdCampaign, setAdActive } from "../../ads/actions/adActions";

interface PlacementInfo {
  slot: AdPlacementSlot;
  name: string;
  recommendedSize: string;
  description: string;
}

/** Every placement on the site (must match backend/app/models/ad.py). */
export const PLACEMENTS: PlacementInfo[] = [
  {
    slot: "header",
    name: "Top Masthead Leaderboard",
    recommendedSize: "970x250 / 728x90",
    description: "High-impact placement above the homepage lead story.",
  },
  {
    slot: "sidebar",
    name: "Right Rail Premium Rectangle",
    recommendedSize: "300x250",
    description: "Top of the homepage right-hand column.",
  },
  {
    slot: "sidebar-tall",
    name: "Right Rail Half Page",
    recommendedSize: "300x600",
    description: "Tall placement in the homepage right-hand column, below the rectangle ad.",
  },
  {
    slot: "category-leaderboard",
    name: "Category Page Leaderboard",
    recommendedSize: "728x90",
    description: "Banner at the top of every category page, above the category title.",
  },
  {
    slot: "in-feed",
    name: "In-Feed Article Native Slot",
    recommendedSize: "Responsive (680x150)",
    description: "Sponsor card inside every article, after the third paragraph.",
  },
  {
    slot: "footer",
    name: "Bottom Footer Leaderboard",
    recommendedSize: "728x90",
    description: "Full-width sponsor banner above the site footer on every page.",
  },
  {
    slot: "popup",
    name: "Homepage Pop-up",
    recommendedSize: "600x500",
    description: "Shown over the homepage at most once a day per reader; easy to close.",
  },
];

const STATUS = {
  live: { label: "Live", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
  paused: { label: "Paused", className: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300" },
  scheduled: { label: "Scheduled", className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
  ended: { label: "Ended", className: "bg-muted text-muted-foreground" },
} as const;

/** ISO time -> value for <input type="datetime-local"> in the browser's time zone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso)
  );

export interface AdManagerClientProps {
  initialAds: CmsAd[];
}

export const AdManagerClient: React.FC<AdManagerClientProps> = ({ initialAds }) => {
  const [ads, setAds] = useState<CmsAd[]>(initialAds);
  const [editing, setEditing] = useState<PlacementInfo | null>(null);
  const [title, setTitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageObjectKey, setImageObjectKey] = useState<string | null>(null);
  const [externalImageUrl, setExternalImageUrl] = useState("");
  const [isBannerUploading, setIsBannerUploading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [confirmRemove, setConfirmRemove] = useState<AdPlacementSlot | null>(null);
  const [isPending, startTransition] = useTransition();
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const adFor = (slot: AdPlacementSlot) => ads.find((a) => a.slot === slot) ?? null;
  const replace = (ad: CmsAd) => setAds((list) => [...list.filter((a) => a.slot !== ad.slot), ad]);

  const handleOpenEdit = (placement: PlacementInfo) => {
    const ad = adFor(placement.slot);
    setEditing(placement);
    setTitle(ad?.title ?? "");
    setDestinationUrl(ad?.destinationUrl ?? "https://");
    setImageUrl(ad?.imageUrl ?? "");
    setImageObjectKey(ad?.imageObjectKey ?? null);
    setExternalImageUrl(ad?.externalImageUrl ?? "");
    setIsActive(ad?.isActive ?? true);
    setStartsAt(toLocalInput(ad?.startsAt ?? null));
    setEndsAt(toLocalInput(ad?.endsAt ?? null));
    setNotification(null);
  };

  const handleSaveCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await saveAdCampaign({
        slot: editing.slot,
        title,
        destinationUrl,
        imageObjectKey,
        imageUrl: imageObjectKey ? null : externalImageUrl,
        isActive,
        startsAt: fromLocalInput(startsAt),
        endsAt: fromLocalInput(endsAt),
      });
      if (res.success && res.data) {
        replace(res.data);
        setEditing(null);
        setNotification({ type: "success", message: `Saved the ${editing.name} campaign.` });
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setNotification({ type: "error", message: fieldError || res.error || "Could not save the campaign." });
      }
    });
  };

  const handleToggleActive = (ad: CmsAd) => {
    startTransition(async () => {
      const res = await setAdActive({ slot: ad.slot, isActive: !ad.isActive });
      if (res.success && res.data) replace(res.data);
      else setNotification({ type: "error", message: res.error || "Could not change the campaign." });
    });
  };

  const handleRemoveCampaign = (slot: AdPlacementSlot) => {
    startTransition(async () => {
      const res = await removeAdCampaign({ slot });
      setConfirmRemove(null);
      if (res.success) {
        setAds((list) => list.filter((a) => a.slot !== slot));
        setNotification({ type: "success", message: "Campaign removed from this placement." });
      } else {
        setNotification({ type: "error", message: res.error || "Could not remove the campaign." });
      }
    });
  };

  const totalImpressions = ads.reduce((sum, a) => sum + a.impressions, 0);
  const totalClicks = ads.reduce((sum, a) => sum + a.clicks, 0);
  const liveCount = ads.filter((a) => a.status === "live").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Advertisement Campaign Manager</h2>
          <p className="text-sm text-muted-foreground">
            One sponsor campaign per placement. Views count when an ad is actually seen; clicks are counted
            once per reader.
          </p>
        </div>
      </div>

      {notification && (
        <Notification variant={notification.type} message={notification.message} onClose={() => setNotification(null)} />
      )}

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Total Impressions</span>
          <div className="text-2xl font-black text-foreground mt-1">{totalImpressions.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Total Clicks</span>
          <div className="text-2xl font-black text-primary mt-1">{totalClicks.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Live Placements</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {liveCount} / {PLACEMENTS.length}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Avg Click Rate (CTR)</span>
          <div className="text-2xl font-black text-foreground mt-1">
            {((totalClicks / (totalImpressions || 1)) * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Placement Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PLACEMENTS.map((p) => {
          const ad = adFor(p.slot);
          const status = ad ? STATUS[ad.status] : null;
          const ctr = ad && ad.impressions ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : "0.00";

          return (
            <div
              key={p.slot}
              data-testid={`placement-${p.slot}`}
              className="rounded-lg border border-border bg-card p-5 space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-foreground">{p.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                  </div>
                  <Badge variant={ad?.status === "live" ? "brand" : "default"}>{p.slot}</Badge>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Standard Dimension:</span>
                  <strong className="text-foreground font-mono">{p.recommendedSize}</strong>
                </div>

                <div className="mt-4 p-3 rounded-md bg-secondary/50 border border-border/80 space-y-2">
                  {ad && status ? (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-foreground truncate">{ad.title}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground truncate">Link: {ad.destinationUrl}</div>
                      {(ad.startsAt || ad.endsAt) && (
                        <div className="text-[11px] text-muted-foreground">
                          {ad.startsAt && `From ${formatTime(ad.startsAt)}`}
                          {ad.startsAt && ad.endsAt && " · "}
                          {ad.endsAt && `Until ${formatTime(ad.endsAt)}`}
                        </div>
                      )}
                      <div className="mt-2 h-16 w-full rounded overflow-hidden bg-muted relative border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small CMS preview */}
                        <img src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground italic py-2 text-center">
                      No sponsor campaign. This placement is hidden on the live site.
                    </div>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs py-2 border-t border-border/60">
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">Views</span>
                    <strong className="text-foreground">{(ad?.impressions ?? 0).toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">Clicks</span>
                    <strong className="text-foreground">{(ad?.clicks ?? 0).toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-[10px] uppercase block">CTR</span>
                    <strong className="text-primary">{ctr}%</strong>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(p)}
                  className="text-primary font-semibold hover:underline cursor-pointer"
                >
                  {ad ? "Edit Campaign" : "+ Assign Campaign"}
                </button>

                {ad && (
                  <div className="flex items-center gap-3">
                    {ad.status !== "ended" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleActive(ad)}
                        className="text-muted-foreground hover:text-foreground font-medium cursor-pointer"
                      >
                        {ad.isActive ? "Pause" : "Resume"}
                      </button>
                    )}
                    {confirmRemove === p.slot ? (
                      <>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleRemoveCampaign(p.slot)}
                          className="text-destructive hover:underline font-bold cursor-pointer"
                        >
                          Confirm remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemove(null)}
                          className="text-muted-foreground hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemove(p.slot)}
                        className="text-destructive hover:underline font-semibold cursor-pointer"
                      >
                        Unassign
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <Dialog
          isOpen={true}
          onClose={() => setEditing(null)}
          title={`Configure Placement: ${editing.name}`}
          description={`Recommended banner dimensions: ${editing.recommendedSize}`}
        >
          <form onSubmit={handleSaveCampaign} className="space-y-4 pt-2">
            <Input
              id="ad-title"
              label="Campaign Sponsor Title"
              placeholder="e.g. Bank of Ceylon Festive Loans"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <Input
              id="ad-destination"
              label="Destination Landing Page URL"
              type="url"
              placeholder="https://example.com/landing-page"
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              required
            />

            <BannerUploadField
              imageUrl={imageUrl}
              recommendedSize={editing.recommendedSize}
              onUploadingChange={setIsBannerUploading}
              onChange={(url, key) => {
                setImageUrl(url);
                setImageObjectKey(key);
                if (key) setExternalImageUrl("");
              }}
            />

            <Input
              id="ad-image-url"
              label="Or paste a banner image URL"
              type="url"
              placeholder="https://..."
              value={externalImageUrl}
              onChange={(e) => {
                setExternalImageUrl(e.target.value);
                setImageUrl(e.target.value);
                setImageObjectKey(null);
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="ad-starts"
                label="Start showing (optional)"
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
              <Input
                id="ad-ends"
                label="Stop showing (optional)"
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-input text-primary focus:ring-primary"
              />
              <span className="text-sm font-semibold text-foreground">Campaign is switched on</span>
            </label>

            <div className="pt-4 border-t border-border flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" isLoading={isPending} disabled={isBannerUploading}>
                Save & Apply Placement
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};
