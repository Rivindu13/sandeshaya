"use client";

import React, { useState } from "react";
import { TickerItem } from "../../ticker/types";
import { Input, Button, Select, Notification, EmptyState, Badge } from "@/components/ui";
import { createTickerItem } from "../../ticker/actions/tickerActions";
import { BreakingNewsTicker } from "../../ticker/components/BreakingNewsTicker";

export interface TickerManagerClientProps {
  initialItems: TickerItem[];
}

export const TickerManagerClient: React.FC<TickerManagerClientProps> = ({
  initialItems,
}) => {
  const [items, setItems] = useState<TickerItem[]>(initialItems);
  const [headline, setHeadline] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [priority, setPriority] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) return;

    setIsSubmitting(true);
    setNotification(null);

    const res = await createTickerItem({
      text: headline.trim(),
      linkUrl: linkUrl.trim() || undefined,
      priority: Number(priority),
    });

    setIsSubmitting(false);

    if (res.success && res.data) {
      const newItem: TickerItem = {
        id: res.data.id || "tick-" + Date.now(),
        text: res.data.text,
        linkUrl: res.data.linkUrl,
        priority: res.data.priority,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      setItems([newItem, ...items]);
      setHeadline("");
      setLinkUrl("");
      setNotification({
        type: "success",
        message: "Breaking alert published to live ticker successfully.",
      });
    } else {
      setNotification({
        type: "error",
        message: res.error || "Failed to create ticker alert.",
      });
    }
  };

  const handleToggleStatus = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item))
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setNotification({
      type: "success",
      message: "Ticker item removed.",
    });
  };

  const activeItems = items.filter((i) => i.isActive);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Breaking News Ticker Manager
          </h2>
          <p className="text-sm text-muted-foreground">
            Control live ticker alerts that appear across the public header.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Active Alerts:</span>
          <Badge variant="brand">{activeItems.length}</Badge>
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
          <span>{activeItems.length} active alerts in rotation</span>
        </div>
        <BreakingNewsTicker items={activeItems} />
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
              label="Alert Headline (පුවත් සිරස්තලය)"
              placeholder="උදා: විශේෂ පාර්ලිමේන්තු විවාදය ඇරඹේ..."
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
            />

            <Input
              label="Target Article Link URL (Optional)"
              type="url"
              placeholder="https://sandeshaya.lk/article/..."
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />

            <Select
              label="Priority Level"
              value={String(priority)}
              onChange={(e) => setPriority(Number(e.target.value))}
              options={[
                { value: "0", label: "Normal Priority (P0)" },
                { value: "1", label: "High Priority (P1)" },
                { value: "2", label: "Urgent Flash News (P2)" },
              ]}
            />

            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={isSubmitting || !headline.trim()}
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
              <h3 className="text-sm font-bold text-foreground">
                Configured Ticker Alerts
              </h3>
              <span className="text-xs text-muted-foreground">
                {items.length} total items
              </span>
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
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-secondary/40 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-foreground max-w-xs">
                          <div className="truncate">{item.text}</div>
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
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              item.priority >= 2
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                                : item.priority === 1
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                  : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {item.priority >= 2
                              ? "Urgent"
                              : item.priority === 1
                                ? "High"
                                : "Normal"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                              item.isActive
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:opacity-80"
                                : "bg-muted text-muted-foreground hover:bg-secondary"
                            }`}
                          >
                            {item.isActive ? "● Active" : "○ Paused"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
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
