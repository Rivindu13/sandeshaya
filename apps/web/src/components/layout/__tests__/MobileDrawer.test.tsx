import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MobileDrawer } from "../MobileDrawer";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

describe("MobileDrawer", () => {
  it("renders nothing when isOpen is false", () => {
    const { container } = render(<MobileDrawer isOpen={false} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders dialog with accessibility attributes when isOpen is true", () => {
    render(<MobileDrawer isOpen={true} onClose={vi.fn()} />);

    const dialog = screen.getByRole("dialog", { name: "සංචලන මෙනුව (Navigation Menu)" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("id", "mobile-navigation-drawer");
  });

  it("calls onClose when close button is clicked", () => {
    const handleClose = vi.fn();
    render(<MobileDrawer isOpen={true} onClose={handleClose} />);

    const closeBtn = screen.getByRole("button", { name: "Close navigation menu" });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when backdrop overlay is clicked", () => {
    const handleClose = vi.fn();
    const { container } = render(<MobileDrawer isOpen={true} onClose={handleClose} />);

    const backdrop = container.querySelector(".fixed.inset-0.bg-black\\/60");
    expect(backdrop).toBeInTheDocument();
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(handleClose).toHaveBeenCalledTimes(1);
    }
  });

  it("calls onClose when Escape key is pressed", () => {
    const handleClose = vi.fn();
    render(<MobileDrawer isOpen={true} onClose={handleClose} />);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
