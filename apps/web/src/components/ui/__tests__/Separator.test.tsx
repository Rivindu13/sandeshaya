import React from "react";
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Separator } from "../Separator";

describe("Separator", () => {
  it("renders horizontal separator with decorative role=none by default", () => {
    const { container } = render(<Separator />);
    const sep = container.firstChild as HTMLElement;
    expect(sep).toHaveAttribute("role", "none");
    expect(sep).toHaveAttribute("aria-hidden", "true");
    expect(sep.className).toContain("h-px w-full");
  });

  it("renders accessible vertical separator when decorative is false", () => {
    const { container } = render(<Separator orientation="vertical" decorative={false} />);
    const sep = container.firstChild as HTMLElement;
    expect(sep).toHaveAttribute("role", "separator");
    expect(sep).toHaveAttribute("aria-orientation", "vertical");
    expect(sep.className).toContain("h-full w-px");
  });
});
