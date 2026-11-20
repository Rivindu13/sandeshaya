"use client";

import React, { useEffect, useState } from "react";

/**
 * "Time ago" label for a timestamp, in two styles:
 * - "short" (most-read box): "2m", "5h", "3d"
 * - "long" (news cards and articles): "5 minutes ago", "1 day ago",
 *   "1 week ago", "1 month ago", "1 year ago"
 *
 * Worked out in the reader's browser (not on the server), so cached pages
 * never show a stale value, and refreshed every minute while the page is open.
 * The full date is kept in the <time> element's title and dateTime.
 */

const ONE_MINUTE_MS = 60_000;

export function formatTimeAgo(iso: string, nowMs: number): string {
  const diffMs = Math.max(0, nowMs - new Date(iso).getTime());
  const minutes = Math.floor(diffMs / ONE_MINUTE_MS);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;

/**
 * Long form, e.g. "3 hours ago".
 * Steps up a unit at: 60 minutes → hours, 24 hours → days, 7 days → weeks,
 * 4 weeks → months, 12 months (365 days) → years.
 */
export function formatTimeAgoLong(iso: string, nowMs: number): string {
  const diffMs = Math.max(0, nowMs - new Date(iso).getTime());
  const minutes = Math.floor(diffMs / ONE_MINUTE_MS);
  if (minutes < 1) return "just now";
  if (minutes < 60) return plural(minutes, "minute");

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return plural(hours, "hour");

  const days = Math.floor(hours / 24);
  if (days < 7) return plural(days, "day");

  const weeks = Math.floor(days / 7);
  if (weeks < 4) return plural(weeks, "week");

  if (days < 365) {
    // 4 weeks counts as 1 month; after that, whole 30-day months (max 11).
    const months = Math.min(11, Math.max(1, Math.floor(days / 30)));
    return plural(months, "month");
  }

  return plural(Math.floor(days / 365), "year");
}

const fullDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

export interface TimeAgoProps {
  dateTime: string;
  /** "short" = "3d" (default), "long" = "3 days ago". */
  format?: "short" | "long";
  className?: string;
}

export const TimeAgo: React.FC<TimeAgoProps> = ({ dateTime, format = "short", className }) => {
  // null until mounted in the browser, so server and first client render match.
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const first = setTimeout(tick, 0); // right after mount
    const timer = setInterval(tick, ONE_MINUTE_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const label =
    nowMs === null
      ? ""
      : format === "long"
        ? formatTimeAgoLong(dateTime, nowMs)
        : formatTimeAgo(dateTime, nowMs);

  return (
    <time dateTime={dateTime} title={fullDate(dateTime)} className={className}>
      {label}
    </time>
  );
};
