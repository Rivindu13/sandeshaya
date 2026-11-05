import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdManagerClient } from "../AdManagerClient";

describe("AdManagerClient", () => {
  it("renders all advertisement placement slots with recommended dimensions", () => {
    render(<AdManagerClient />);

    expect(screen.getByText("Advertisement Campaign Manager")).toBeInTheDocument();
    expect(screen.getByText("Top Masthead Leaderboard")).toBeInTheDocument();
    expect(screen.getByText("Right Rail Premium Rectangle")).toBeInTheDocument();
    expect(screen.getByText("In-Feed Article Native Slot")).toBeInTheDocument();
    expect(screen.getByText("Bottom Footer Leaderboard")).toBeInTheDocument();
    expect(screen.getByText("970x250 / 728x90")).toBeInTheDocument();
  });

  it("opens edit dialog when clicking edit or assign button", () => {
    render(<AdManagerClient />);

    const assignBtn = screen.getAllByRole("button", { name: /\+ Assign Campaign/i })[0];
    fireEvent.click(assignBtn);

    expect(screen.getByText(/Configure Placement:/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Campaign Sponsor Title/i)).toBeInTheDocument();
  });

  it("toggles pause/resume state on campaign slot", () => {
    render(<AdManagerClient />);

    const pauseBtn = screen.getAllByRole("button", { name: "Pause" })[0];
    fireEvent.click(pauseBtn);

    expect(screen.getAllByRole("button", { name: "Resume" })).toHaveLength(1);
  });
});
