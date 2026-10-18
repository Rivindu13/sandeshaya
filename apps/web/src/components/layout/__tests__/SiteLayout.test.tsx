import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SiteLayout } from "../SiteLayout";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

describe("SiteLayout", () => {
  it("renders masthead, category nav, main container with children, and footer", () => {
    render(
      <SiteLayout>
        <div data-testid="page-content">Test Page Content</div>
      </SiteLayout>
    );

    // Skip to content link
    const skipLink = screen.getByRole("link", {
      name: "මුල් අන්තර්ගතය වෙත යන්න (Skip to main content)",
    });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute("href", "#main-content");

    // Masthead brand
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByText("SANDESHAYA • NATIONAL DIGITAL JOURNALISM")
    ).toBeInTheDocument();

    // Category navigation
    expect(screen.getByTestId("category-nav")).toBeInTheDocument();

    // Main content landmark
    const main = screen.getByRole("main");
    expect(main).toBeInTheDocument();
    expect(main).toHaveAttribute("id", "main-content");
    expect(screen.getByTestId("page-content")).toBeInTheDocument();

    // Footer
    const footer = screen.getByRole("contentinfo");
    expect(footer).toBeInTheDocument();
    expect(screen.getByText("SANDESHAYA DIGITAL NEWS")).toBeInTheDocument();
  });
});
