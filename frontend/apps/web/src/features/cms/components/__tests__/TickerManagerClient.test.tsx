import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TickerManagerClient } from "../TickerManagerClient";
import { TickerItem } from "../../../ticker/types";

const mockItems: TickerItem[] = [
  {
    id: "tick-01",
    text: "විශේෂ කාලගුණ නිවේදනය: බස්නාහිර සහ දකුණු පළාත්වලට තද වැසි",
    linkUrl: "/article/weather-update",
    priority: 2,
    isActive: true,
    createdAt: "2026-10-18T05:00:00.000Z",
  },
  {
    id: "tick-02",
    text: "කොළඹ කොටස් වෙළෙඳපොළ සමස්ත මිල දර්ශකය ඉහළට",
    priority: 1,
    isActive: false,
    createdAt: "2026-10-18T04:30:00.000Z",
  },
];

describe("TickerManagerClient", () => {
  it("renders active ticker items and priority badges", () => {
    render(<TickerManagerClient initialItems={mockItems} />);

    expect(screen.getByText("Breaking News Ticker Manager")).toBeInTheDocument();
    // Once in the table, twice in the live preview ticker (its looping strip
    // holds a visible copy and a hidden repeat copy).
    expect(
      screen.getAllByText("විශේෂ කාලගුණ නිවේදනය: බස්නාහිර සහ දකුණු පළාත්වලට තද වැසි")
    ).toHaveLength(3);
    expect(screen.getByText("Urgent")).toBeInTheDocument();
    expect(screen.getByText("● Active")).toBeInTheDocument();
    expect(screen.getByText("○ Paused")).toBeInTheDocument();
  });

  it("toggles active status when status button is clicked", () => {
    render(<TickerManagerClient initialItems={mockItems} />);

    const activeToggle = screen.getByText("● Active");
    fireEvent.click(activeToggle);

    expect(screen.getAllByText("○ Paused")).toHaveLength(2);
  });

  it("deletes a ticker item when delete button is clicked", () => {
    render(<TickerManagerClient initialItems={mockItems} />);

    const deleteButtons = screen.getAllByText("Delete");
    fireEvent.click(deleteButtons[0]);

    expect(
      screen.queryByText("විශේෂ කාලගුණ නිවේදනය: බස්නාහිර සහ දකුණු පළාත්වලට තද වැසි")
    ).not.toBeInTheDocument();
  });
});
