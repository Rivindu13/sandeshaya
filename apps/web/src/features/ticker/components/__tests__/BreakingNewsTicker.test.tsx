import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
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
  it("renders active ticker text with breaking badge", () => {
    render(<BreakingNewsTicker items={mockTickers} />);

    expect(screen.getByText("උණුසුම්")).toBeInTheDocument();
    expect(screen.getByText("උණුසුම් පුවත 1: නව ආර්ථික ප්‍රතිසංස්කරණ")).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
  });

  it("advances to next item when next button is clicked", () => {
    render(<BreakingNewsTicker items={mockTickers} />);

    const nextBtn = screen.getByRole("button", { name: "Next breaking news item" });
    fireEvent.click(nextBtn);

    expect(screen.getByText("උණුසුම් පුවත 2: කාලගුණ අනතුරු ඇඟවීම")).toBeInTheDocument();
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });
});
