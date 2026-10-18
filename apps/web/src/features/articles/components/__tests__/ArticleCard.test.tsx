import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ArticleCard } from "../ArticleCard";
import { ArticleListItem } from "../../types";

const mockArticle: ArticleListItem = {
  id: "art-test-01",
  slug: "sports-cricket-championship",
  title: "ශ්‍රී ලංකා කණ්ඩායම ජයග්‍රහණය තහවුරු කරයි",
  summary: "අවසන් පන්දුවාරයේදී දැක්වූ විශිෂ්ට දක්ෂතාව මත ශ්‍රී ලංකා කණ්ඩායම ජයග්‍රහණය වාර්තා කළේය.",
  category: {
    id: "cat-03",
    slug: "sports",
    name: "Sports",
    nameSinhala: "ක්‍රීඩා",
  },
  author: {
    id: "usr-02",
    name: "සුපුන් දිසානායක",
  },
  publishedAt: "2026-10-18T06:00:00.000Z",
  viewCount: 1800,
  likeCount: 95,
};

describe("ArticleCard", () => {
  it("renders standard vertical card with headline, summary, and category badge", () => {
    render(<ArticleCard article={mockArticle} variant="standard" />);

    expect(screen.getByRole("link", { name: "ක්‍රීඩා" })).toBeInTheDocument();
    const titleLink = screen.getByRole("link", {
      name: "ශ්‍රී ලංකා කණ්ඩායම ජයග්‍රහණය තහවුරු කරයි",
    });
    expect(titleLink).toHaveAttribute("href", "/article/sports-cricket-championship");
    expect(screen.getByText(/අවසන් පන්දුවාරයේදී දැක්වූ/)).toBeInTheDocument();
    expect(screen.getByText("සුපුන් දිසානායක")).toBeInTheDocument();
  });

  it("renders horizontal variant for feed layout", () => {
    render(<ArticleCard article={mockArticle} variant="horizontal" />);

    expect(screen.getByRole("link", { name: "ක්‍රීඩා" })).toBeInTheDocument();
    expect(screen.getByText("ශ්‍රී ලංකා කණ්ඩායම ජයග්‍රහණය තහවුරු කරයි")).toBeInTheDocument();
    expect(screen.getByText(/අවසන් පන්දුවාරයේදී දැක්වූ/)).toBeInTheDocument();
  });

  it("renders compact variant", () => {
    render(<ArticleCard article={mockArticle} variant="compact" />);

    expect(screen.getByRole("link", { name: "ක්‍රීඩා" })).toBeInTheDocument();
    expect(screen.getByText("ශ්‍රී ලංකා කණ්ඩායම ජයග්‍රහණය තහවුරු කරයි")).toBeInTheDocument();
  });
});
