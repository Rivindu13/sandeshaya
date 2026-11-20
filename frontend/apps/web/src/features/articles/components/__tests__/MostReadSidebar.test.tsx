import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MostReadSidebar } from "../MostReadSidebar";
import { ArticleListItem } from "../../types";

const mockTrending: ArticleListItem[] = [
  {
    id: "trend-01",
    slug: "trending-story-1",
    title: "පළමු ප්‍රමුඛ පුවතේ සිරස්තලය",
    summary: "සාරාංශය",
    category: { id: "cat-1", slug: "politics", name: "Politics", nameSinhala: "දේශපාලන" },
    author: { id: "u-1", name: "කසුන්" },
    publishedAt: "2026-10-18T01:00:00.000Z",
    viewCount: 4500,
    likeCount: 200,
  },
  {
    id: "trend-02",
    slug: "trending-story-2",
    title: "දෙවන ප්‍රමුඛ පුවතේ සිරස්තලය",
    summary: "සාරාංශය 2",
    category: { id: "cat-2", slug: "economy", name: "Economy", nameSinhala: "ආර්ථික" },
    author: { id: "u-2", name: "නිලන්ති" },
    publishedAt: "2026-10-18T02:00:00.000Z",
    viewCount: 3200,
    likeCount: 150,
  },
];

describe("MostReadSidebar", () => {
  it("renders the heading and each story's headline and date, without rank numbers", async () => {
    render(<MostReadSidebar articles={mockTrending} />);

    expect(screen.getByText("වැඩිම පිරිසක් කියවූ")).toBeInTheDocument();
    expect(screen.queryByText("🔥")).not.toBeInTheDocument();
    expect(screen.queryByText("01")).not.toBeInTheDocument();
    expect(screen.queryByText("02")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "පළමු ප්‍රමුඛ පුවතේ සිරස්තලය" })).toHaveAttribute(
      "href",
      "/article/trending-story-1"
    );
    expect(screen.getByText("දෙවන ප්‍රමුඛ පුවතේ සිරස්තලය")).toBeInTheDocument();
    // Each story shows its view count
    expect(screen.getByText("4,500 views")).toBeInTheDocument();
    expect(screen.getByText("3,200 views")).toBeInTheDocument();

    // Each story shows a "time ago" label, e.g. "33d"
    const times = document.querySelectorAll("time");
    expect(times).toHaveLength(2);
    await waitFor(() =>
      times.forEach((t) => expect(t.textContent).toMatch(/^(now|\d+[mhd])$/))
    );
  });
});
