import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ArticleHero } from "../ArticleHero";
import { ArticleListItem } from "../../types";

const mockLeadArticle: ArticleListItem = {
  id: "lead-01",
  slug: "national-economic-reforms-announced",
  title: "ශ්‍රී ලංකාවේ නව ආර්ථික ප්‍රතිසංස්කරණ වැඩපිළිවෙළ ප්‍රකාශයට පත් කෙරේ",
  summary:
    "රටේ මූල්‍ය ස්ථාවරත්වය සහ දිගුකාලීන ආර්ථික වර්ධනය අරමුණු කරගත් නව ප්‍රතිසංස්කරණ මාලාවක් අද දින නිල වශයෙන් එළිදක්වන ලදී.",
  category: {
    id: "cat-02",
    slug: "economy",
    name: "Economy",
    nameSinhala: "ආර්ථික",
  },
  author: {
    id: "usr-01",
    name: "නිලන්ති ද සිල්වා",
  },
  photographerCredit: "සන්දේශය ඡායාරූප අංශය",
  publishedAt: "2026-10-18T04:00:00.000Z",
  viewCount: 3450,
  likeCount: 120,
};

describe("ArticleHero", () => {
  it("renders lead article title, summary, author, and breaking news indicator", () => {
    render(<ArticleHero leadArticle={mockLeadArticle} />);

    // Breaking / lead indicator
    expect(screen.getByText("ප්‍රධාන පුවත")).toBeInTheDocument();

    // Category badge
    expect(screen.getByRole("link", { name: "ආර්ථික" })).toBeInTheDocument();

    // Title
    const titleLink = screen.getByRole("link", {
      name: "ශ්‍රී ලංකාවේ නව ආර්ථික ප්‍රතිසංස්කරණ වැඩපිළිවෙළ ප්‍රකාශයට පත් කෙරේ",
    });
    expect(titleLink).toHaveAttribute("href", "/article/national-economic-reforms-announced");

    // Summary
    expect(
      screen.getByText(
        "රටේ මූල්‍ය ස්ථාවරත්වය සහ දිගුකාලීන ආර්ථික වර්ධනය අරමුණු කරගත් නව ප්‍රතිසංස්කරණ මාලාවක් අද දින නිල වශයෙන් එළිදක්වන ලදී."
      )
    ).toBeInTheDocument();

    // Author
    expect(screen.getByText("නිලන්ති ද සිල්වා")).toBeInTheDocument();

    // Full article action link
    expect(screen.getByRole("link", { name: /සම්පූර්ණ පුවත කියවන්න/ })).toHaveAttribute(
      "href",
      "/article/national-economic-reforms-announced"
    );
  });
});
