import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Avatar } from "../Avatar";

describe("Avatar", () => {
  it("renders image when src is valid", () => {
    render(<Avatar src="https://example.com/avatar.jpg" alt="Kasun Perera" />);
    const img = screen.getByRole("img", { name: "Kasun Perera" });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "https://example.com/avatar.jpg");
  });

  it("renders initials fallback when no src is provided", () => {
    render(<Avatar alt="Randima Jayasinghe" name="Randima Jayasinghe" />);
    expect(screen.getByText("RJ")).toBeInTheDocument();
  });

  it("falls back to initials when image errors out", () => {
    render(
      <Avatar
        src="https://example.com/broken.jpg"
        alt="Nimal Siripala"
        name="Nimal Siripala"
      />
    );

    const img = screen.getByRole("img", { name: "Nimal Siripala" });
    fireEvent.error(img);

    expect(screen.getByText("NS")).toBeInTheDocument();
  });

  it("renders status indicator when status prop is passed", () => {
    render(<Avatar name="Admin User" alt="Admin User" status="online" />);

    expect(screen.getByLabelText("Status: online")).toBeInTheDocument();
  });
});
