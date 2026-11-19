import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BreakingNewsTicker } from "../BreakingNewsTicker";
import { TickerItem } from "../../types";

const mockTickers: TickerItem[] = [
  {
    id: "tick-1",
    text: "උණුසුම් පුවත 1: නව ආර්ථික ප්‍රතිසංස්කරණ",
    priority: 1,
    linkUrl: "/article/1",
    isActive: true,
    createdAt: "2026-10-18T00:00:00.000Z",
  },
  {
    id: "tick-2",
    text: "උණුසුම් පුවත 2: කාලගුණ අනතුරු ඇඟවීම",
    priority: 2,
    isActive: true,
    createdAt: "2026-10-18T00:00:00.000Z",
  },
];

describe("BreakingNewsTicker", () => {
  it("renders the breaking badge and every headline in the scrolling strip", () => {
    render(<BreakingNewsTicker items={mockTickers} />);

    expect(screen.getByText("උණුසුම් පුවත්")).toBeInTheDocument();
    expect(screen.getAllByText("උණුසුම් පුවත 1: නව ආර්ථික ප්‍රතිසංස්කරණ")[0]).toBeVisible();
    expect(screen.getAllByText("උණුසුම් පුවත 2: කාලගුණ අනතුරු ඇඟවීම")[0]).toBeVisible();
  });

  it("repeats the headlines in a hidden copy so the loop is seamless", () => {
    render(<BreakingNewsTicker items={mockTickers} />);

    const copies = screen.getAllByText("උණුසුම් පුවත 1: නව ආර්ථික ප්‍රතිසංස්කරණ", {
      ignore: false,
    });
    expect(copies).toHaveLength(2);
    // The repeat is hidden from screen readers and skipped by the Tab key.
    const repeat = copies[1];
    expect(repeat.closest("[aria-hidden='true']")).not.toBeNull();
    expect(repeat).toHaveAttribute("tabindex", "-1");
  });

  it("links headlines that have a URL", () => {
    render(<BreakingNewsTicker items={mockTickers} />);

    const link = screen.getByRole("link", { name: "උණුසුම් පුවත 1: නව ආර්ථික ප්‍රතිසංස්කරණ" });
    expect(link).toHaveAttribute("href", "/article/1");
  });

  it("renders nothing when there are no items", () => {
    const { container } = render(<BreakingNewsTicker items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
