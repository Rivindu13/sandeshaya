import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingSpinner } from "../LoadingSpinner";

describe("LoadingSpinner", () => {
  it("renders with status role and accessible label", () => {
    render(<LoadingSpinner label="Saving story..." />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Saving story...")).toBeInTheDocument();
  });

  it("applies size and color styling", () => {
    const { container } = render(<LoadingSpinner size="lg" color="primary" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("h-8 w-8");
    expect(svg?.getAttribute("class")).toContain("text-primary");
  });
});
