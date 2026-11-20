import { describe, it, expect } from "vitest";
import { formatTimeAgo, formatTimeAgoLong } from "../TimeAgo";

const NOW = new Date("2026-11-20T12:00:00.000Z").getTime();
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("formatTimeAgo (short)", () => {
  it("shows 'now' for under a minute", () => {
    expect(formatTimeAgo("2026-11-20T11:59:30.000Z", NOW)).toBe("now");
  });

  it("shows minutes, hours and days", () => {
    expect(formatTimeAgo("2026-11-20T11:58:00.000Z", NOW)).toBe("2m");
    expect(formatTimeAgo("2026-11-20T11:15:00.000Z", NOW)).toBe("45m");
    expect(formatTimeAgo("2026-11-20T07:00:00.000Z", NOW)).toBe("5h");
    expect(formatTimeAgo("2026-11-17T12:00:00.000Z", NOW)).toBe("3d");
  });

  it("never shows a negative time for future dates", () => {
    expect(formatTimeAgo("2026-11-21T12:00:00.000Z", NOW)).toBe("now");
  });
});

describe("formatTimeAgoLong", () => {
  const cases: [string, number, string][] = [
    ["under a minute", 30_000, "just now"],
    ["1 minute", MIN, "1 minute ago"],
    ["45 minutes", 45 * MIN, "45 minutes ago"],
    ["1 hour", HOUR, "1 hour ago"],
    ["23 hours", 23 * HOUR, "23 hours ago"],
    ["24 hours", 24 * HOUR, "1 day ago"],
    ["6 days", 6 * DAY, "6 days ago"],
    ["7 days", 7 * DAY, "1 week ago"],
    ["27 days", 27 * DAY, "3 weeks ago"],
    ["4 weeks", 28 * DAY, "1 month ago"],
    ["2 months", 61 * DAY, "2 months ago"],
    ["just under a year", 364 * DAY, "11 months ago"],
    ["12 months", 365 * DAY, "1 year ago"],
    ["2 years", 2 * 365 * DAY, "2 years ago"],
  ];

  it.each(cases)("%s → %s", (_label, msAgo, expected) => {
    expect(formatTimeAgoLong(ago(msAgo), NOW)).toBe(expected);
  });

  it("treats future dates as just now", () => {
    expect(formatTimeAgoLong(new Date(NOW + HOUR).toISOString(), NOW)).toBe("just now");
  });
});
