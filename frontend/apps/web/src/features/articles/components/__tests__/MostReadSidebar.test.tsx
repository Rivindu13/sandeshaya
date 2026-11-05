import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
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
  it("renders trending heading and numbered ranks", () => {
    render(<MostReadSidebar articles={mockTrending} />);

    expect(screen.getByText("වැඩිම පිරිසක් කියවූ")).toBeInTheDocument();
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("පළමු ප්‍රමුඛ පුවතේ සිරස්තලය")).toBeInTheDocument();
    expect(screen.getByText("දෙවන ප්‍රමුඛ පුවතේ සිරස්තලය")).toBeInTheDocument();
    expect(screen.getByText("4,500 කියවීම්")).toBeInTheDocument();
  });
});
