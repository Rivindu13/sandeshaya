import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ArticleListClient } from "../ArticleListClient";
import { CmsArticleListItem } from "../../queries/cmsQueries";

const mockArticles: CmsArticleListItem[] = [
  {
    id: "art-01",
    title: "ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි",
    slug: "parliament-passes-digital-media-act",
    categoryName: "දේශපාලන",
    authorName: "කසුන් පෙරේරා",
    status: "published",
    updatedAt: "2026-10-14T10:00:00.000Z",
  },
  {
    id: "art-06",
    title: "නව අධිවේගී මාර්ග සංවර්ධන ව්‍යාපෘතියක් පිළිබඳ යෝජනාව",
    slug: "new-highway-development-proposal",
    categoryName: "ආර්ථික",
    authorName: "සුපුන් දිසානායක",
    status: "pending",
    updatedAt: "2026-10-14T05:00:00.000Z",
  },
];

describe("ArticleListClient", () => {
  it("renders newsroom articles with headline, category, status, and author", () => {
    render(<ArticleListClient initialArticles={mockArticles} />);

    expect(screen.getByText("Newsroom Articles")).toBeInTheDocument();
    expect(
      screen.getByText("ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි")
    ).toBeInTheDocument();
    expect(screen.getByText("කසුන් පෙරේරා")).toBeInTheDocument();
    expect(screen.getByText("දේශපාලන")).toBeInTheDocument();
  });

  it("filters articles by status tab", () => {
    render(<ArticleListClient initialArticles={mockArticles} />);

    const pendingTab = screen.getByRole("tab", { name: /Pending Review/i });
    fireEvent.click(pendingTab);

    expect(
      screen.getByText("නව අධිවේගී මාර්ග සංවර්ධන ව්‍යාපෘතියක් පිළිබඳ යෝජනාව")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි")
    ).not.toBeInTheDocument();
  });

  it("filters articles by search input", () => {
    render(<ArticleListClient initialArticles={mockArticles} />);

    const searchInput = screen.getByPlaceholderText(
      "Search by title, author, or category..."
    );
    fireEvent.change(searchInput, { target: { value: "අධිවේගී" } });

    expect(
      screen.getByText("නව අධිවේගී මාර්ග සංවර්ධන ව්‍යාපෘතියක් පිළිබඳ යෝජනාව")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("ඩිජිටල් මාධ්‍ය සහ ජාතික තොරතුරු පනත පාර්ලිමේන්තුවේදී සම්මත වෙයි")
    ).not.toBeInTheDocument();
  });
});
