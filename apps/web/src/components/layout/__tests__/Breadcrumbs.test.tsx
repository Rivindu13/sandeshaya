import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Breadcrumbs } from "../Breadcrumbs";

describe("Breadcrumbs", () => {
  it("returns null when items is empty", () => {
    const { container } = render(<Breadcrumbs items={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders breadcrumb trail with links and active leaf item", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "මුල් පිටුව", href: "/" },
          { label: "දේශපාලන", href: "/category/politics" },
          { label: "පාර්ලිමේන්තු විවාදය", active: true },
        ]}
      />
    );

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: "මුල් පිටුව" });
    expect(homeLink).toHaveAttribute("href", "/");

    const categoryLink = screen.getByRole("link", { name: "දේශපාලන" });
    expect(categoryLink).toHaveAttribute("href", "/category/politics");

    const currentItem = screen.getByText("පාර්ලිමේන්තු විවාදය");
    expect(currentItem).toHaveAttribute("aria-current", "page");
  });

  it("renders separators between breadcrumb items", () => {
    const { container } = render(
      <Breadcrumbs
        items={[
          { label: "මුල් පිටුව", href: "/" },
          { label: "සොයන්න", active: true },
        ]}
      />
    );

    const svgs = container.querySelectorAll("svg[aria-hidden='true']");
    expect(svgs.length).toBe(1);
  });
});
