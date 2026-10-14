import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { IconButton } from "../IconButton";

describe("IconButton", () => {
  it("renders with required aria-label for accessibility", () => {
    render(
      <IconButton aria-label="Close dialog">
        <span aria-hidden="true">✕</span>
      </IconButton>
    );

    const button = screen.getByRole("button", { name: "Close dialog" });
    expect(button).toBeInTheDocument();
  });

  it("handles click handler when enabled", () => {
    const handleClick = vi.fn();
    render(
      <IconButton aria-label="Bookmark" onClick={handleClick}>
        ★
      </IconButton>
    );

    fireEvent.click(screen.getByRole("button", { name: "Bookmark" }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled prop is provided", () => {
    render(
      <IconButton aria-label="Delete" disabled>
        🗑
      </IconButton>
    );

    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  });

  it("shows loading spinner and accessible loading text when isLoading is true", () => {
    render(
      <IconButton aria-label="Save" isLoading>
        💾
      </IconButton>
    );

    const button = screen.getByRole("button", { name: /save/i });
    expect(button).toBeDisabled();
    expect(screen.getByText("Save - loading")).toBeInTheDocument();
  });

  it("supports circular shape", () => {
    render(
      <IconButton aria-label="Profile" shape="circle">
        👤
      </IconButton>
    );

    expect(screen.getByRole("button", { name: "Profile" }).className).toContain(
      "rounded-full"
    );
  });
});
