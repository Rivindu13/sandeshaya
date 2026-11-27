"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CmsTickerItem } from "../../ticker/types";
import { Input, Button, Select, Notification, EmptyState, Badge } from "@/components/ui";
import {
  createTickerItem,
  deleteTickerItem,
  setTickerItemActive,
} from "../../ticker/actions/tickerActions";
import { BreakingNewsTicker } from "../../ticker/components/BreakingNewsTicker";

export interface TickerManagerClientProps {
  initialItems: CmsTickerItem[];
}

const EXPIRY_OPTIONS = [
  { value: "", label: "No end time (until paused or removed)" },
  { value: "1", label: "1 hour" },
  { value: "3", label: "3 hours" },
  { value: "6", label: "6 hours" },
  { value: "12", label: "12 hours" },
  { value: "24", label: "24 hours" },
  { value: "72", label: "3 days" },
];

const PRIORITY = {
  2: { label: "Urgent", className: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" },
  1: { label: "High", className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
  0: { label: "Normal", className: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" },
} as const;

const STATUS = {
  live: { label: "● Live", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
  paused: { label: "○ Paused", className: "bg-muted text-muted-foreground" },
  expired: { label: "Expired", className: "bg-muted text-muted-foreground line-through" },
} as const;

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

/** Live alerts in the order readers see them: highest priority, then newest. */
function liveOrder(items: CmsTickerItem[]) {
  return items
    .filter((i) => i.status === "live")
    .sort((a, b) => b.priority - a.priority || b.createdAt.localeCompare(a.createdAt));
}

export const TickerManagerClient: React.FC<TickerManagerClientProps> = ({ initialItems }) => {
  const router = useRouter();
  const [items, setItems] = useState<CmsTickerItem[]>(initialItems);
  const [headline, setHeadline] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [priority, setPriority] = useState<0 | 1 | 2>(1);
  const [expiresIn, setExpiresIn] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const replace = (updated: CmsTickerItem) =>
    setItems((list) => list.map((i) => (i.id === updated.id ? updated : i)));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) return;
    setNotification(null);

    startTransition(async () => {
      const res = await createTickerItem({
        text: headline.trim(),
        linkUrl: linkUrl.trim() || undefined,
        priority,
        expiresInHours: expiresIn ? Number(expiresIn) : undefined,
      });
      if (res.success && res.data) {
        setItems((list) => [res.data!, ...list]);
        setHeadline("");
        setLinkUrl("");
        setExpiresIn("");
        setNotification({ type: "success", message: "Alert is now live on the site." });
        router.refresh();
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setNotification({ type: "error", message: fieldError || res.error || "Failed to add the alert." });
      }
    });
  };

  const handleToggle = (item: CmsTickerItem) => {
    setNotification(null);
    startTransition(async () => {
      const res = await setTickerItemActive({ id: item.id, isActive: !item.isActive });
      if (res.success && res.data) {
        replace(res.data);
        setNotification({
          type: "success",
          message: res.data.isActive ? "Alert resumed." : "Alert paused; it no longer shows on the site.",
        });
      } else {
        setNotification({ type: "error", message: res.error || "Could not change the alert." });
      }
    });
  };

  const handleDelete = (item: CmsTickerItem) => {
    setNotification(null);
    startTransition(async () => {
      const res = await deleteTickerItem({ id: item.id });
      setConfirmDeleteId(null);
      if (res.success) {
        setItems((list) => list.filter((i) => i.id !== item.id));
        setNotification({ type: "success", message: "Ticker item removed." });
      } else {
        setNotification({ type: "error", message: res.error || "Could not remove the alert." });
      }
    });
  };

  const liveItems = liveOrder(items);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Breaking News Ticker Manager
          </h2>
          <p className="text-sm text-muted-foreground">
            Alerts scroll across the top of the public homepage, most urgent first. Give short-lived
            alerts an end time and they disappear by themselves.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Live Alerts:</span>
          <Badge variant="brand">{liveItems.length}</Badge>
        </div>
      </div>

      {notification && (
        <Notification
          variant={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Live Preview Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>Live Public Bar Preview</span>
          <span>{liveItems.length} live alerts in rotation</span>
        </div>
        {liveItems.length > 0 ? (
          <BreakingNewsTicker items={liveItems} />
        ) : (
          <div className="h-12 rounded-lg border border-dashed border-border flex items-center justify-center text-xs text-muted-foreground">
            No live alerts: the ticker is hidden on the site.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create New Alert Form */}
        <div className="lg:col-span-1">
          <form
            onSubmit={handleCreate}
            className="rounded-lg border border-border bg-card p-5 space-y-4 shadow-xs"
          >
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              + New Breaking Alert
            </h3>

            <Input
              id="ticker-headline"
              label="Alert Headline (පුවත් සිරස්තලය)"
              placeholder="උදා: විශේෂ පාර්ලිමේන්තු විවාදය ඇරඹේ..."
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              maxLength={280}
              helperText={`${headline.trim().length}/280`}
              required
            />

            <Input
              id="ticker-link"
              label="Link (Optional)"
              placeholder="/article/... or https://..."
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              helperText="One of our articles, e.g. /article/budget-2027, or a full https:// address."
            />

            <Select
              label="Priority Level"
              value={String(priority)}
              onChange={(e) => setPriority(Number(e.target.value) as 0 | 1 | 2)}
              options={[
                { value: "0", label: "Normal" },
                { value: "1", label: "High" },
                { value: "2", label: "Urgent (shown first)" },
              ]}
            />

            <Select
              label="Stop Showing After"
              value={expiresIn}
              onChange={(e) => setExpiresIn(e.target.value)}
              options={EXPIRY_OPTIONS}
            />

            <Button
              type="submit"
              isLoading={isPending}
              disabled={isPending || headline.trim().length < 5}
              className="w-full"
            >
              Publish Alert
            </Button>
          </form>
        </div>

        {/* Existing Alerts Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-lg border border-border bg-card overflow-hidden shadow-xs">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Configured Ticker Alerts</h3>
              <span className="text-xs text-muted-foreground">{items.length} total items</span>
            </div>

            {items.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="උණුසුම් පුවත් සටහන් නැත (No Ticker Items)"
                  description="තවමත් කිසිදු සජීවී උණුසුම් පුවත් සටහනක් ඇතුළත් කර නොමැත. නව සටහනක් එක් කරන්න."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Headline</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((item) => {
                      const p = PRIORITY[(item.priority as 0 | 1 | 2) ?? 0] ?? PRIORITY[0];
                      const s = STATUS[item.status];
                      return (
                        <tr key={item.id} className="hover:bg-secondary/40 transition-colors" data-testid="ticker-row">
                          <td className="px-4 py-3 font-medium text-foreground max-w-xs">
                            <div className="truncate" title={item.text}>{item.text}</div>
                            {item.linkUrl && (
                              <a
                                href={item.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-primary hover:underline block truncate mt-0.5"
                              >
                                🔗 {item.linkUrl}
                              </a>
                            )}
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              {item.createdBy ? `Added by ${item.createdBy} · ` : ""}
                              {formatTime(item.createdAt)}
                              {item.expiresAt &&
                                ` · ${item.status === "expired" ? "ended" : "ends"} ${formatTime(item.expiresAt)}`}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${p.className}`}>
                              {p.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.className}`}>
                              {s.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                            {item.status !== "expired" && (
                              <button
                                type="button"
                                onClick={() => handleToggle(item)}
                                disabled={isPending}
                                className="text-xs font-semibold text-foreground hover:underline cursor-pointer disabled:opacity-50"
                              >
                                {item.isActive ? "Pause" : "Resume"}
                              </button>
                            )}
                            {confirmDeleteId === item.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item)}
                                  disabled={isPending}
                                  className="text-xs text-destructive hover:underline font-bold cursor-pointer"
                                >
                                  Confirm delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-xs text-muted-foreground hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
