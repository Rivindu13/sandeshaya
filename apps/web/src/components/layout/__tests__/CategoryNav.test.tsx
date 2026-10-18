import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CategoryNav } from "../CategoryNav";
import { usePathname } from "next/navigation";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

describe("CategoryNav", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("renders home and all 7 editorial categories", () => {
    render(<CategoryNav />);

    expect(screen.getByRole("menuitem", { name: "මුල් පිටුව" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "දේශපාලන" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "ආර්ථික" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "ක්‍රීඩා" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "තාක්ෂණික" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "විදේශ" })).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "කලාව සහ සංස්කෘතිය" })
    ).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "විශේෂාංග" })).toBeInTheDocument();
  });

  it("marks Home as active when pathname is '/'", () => {
    vi.mocked(usePathname).mockReturnValue("/");
    render(<CategoryNav />);

    const homeItem = screen.getByRole("menuitem", { name: "මුල් පිටුව" });
    expect(homeItem).toHaveAttribute("aria-current", "page");
    expect(homeItem.className).toContain("bg-primary");
  });

  it("marks Category as active when navigating to category page", () => {
    vi.mocked(usePathname).mockReturnValue("/category/politics");
    render(<CategoryNav />);

    const politicsItem = screen.getByRole("menuitem", { name: "දේශපාලන" });
    expect(politicsItem).toHaveAttribute("aria-current", "page");
    expect(politicsItem.className).toContain("bg-primary");

    const homeItem = screen.getByRole("menuitem", { name: "මුල් පිටුව" });
    expect(homeItem).not.toHaveAttribute("aria-current");
  });

  it("renders search trigger with accessible label", () => {
    render(<CategoryNav />);
    const searchLink = screen.getByRole("link", { name: "පුවත් සොයන්න (Search news)" });
    expect(searchLink).toHaveAttribute("href", "/search");
  });

  it("opens mobile drawer when hamburger button is clicked", () => {
    render(<CategoryNav />);

    const hamburger = screen.getByRole("button", { name: "Open navigation menu" });
    expect(hamburger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(hamburger);

    const drawer = screen.getByRole("dialog", { name: "සංචලන මෙනුව (Navigation Menu)" });
    expect(drawer).toBeInTheDocument();
  });
});
