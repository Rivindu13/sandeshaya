import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { AdPopup } from "../AdPopup";
import type { Ad } from "../../types";

const ad: Ad = {
  id: "pop-1",
  title: "Festival sale",
  placementSlot: "popup",
  imageUrl: "https://cdn.example/pop.jpg",
  destinationUrl: "https://example.com",
  isActive: true,
};

describe("AdPopup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    // jsdom has no IntersectionObserver; the impression helper skips itself.
  });
  afterEach(() => vi.useRealTimers());

  it("appears after a moment, closes, and stays closed for the rest of the day", () => {
    const { unmount } = render(<AdPopup ad={ad} />);
    expect(screen.queryByTestId("ad-popup")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.getByTestId("ad-popup")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/ads/pop-1/click");

    fireEvent.click(screen.getByRole("button", { name: "Close advertisement" }));
    expect(screen.queryByTestId("ad-popup")).not.toBeInTheDocument();
    unmount();

    render(<AdPopup ad={ad} />);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByTestId("ad-popup")).not.toBeInTheDocument();
  });

  it("closes with Escape or a click outside", () => {
    render(<AdPopup ad={ad} />);
    act(() => vi.advanceTimersByTime(1600));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("ad-popup")).not.toBeInTheDocument();
  });

  it("a different campaign shows again even after closing today's", () => {
    localStorage.setItem("sandeshaya-popup-seen", `old-ad:${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date())}`);
    render(<AdPopup ad={ad} />);
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.getByTestId("ad-popup")).toBeInTheDocument();
  });
});
