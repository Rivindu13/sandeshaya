import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Notification } from "../Notification";

describe("Notification", () => {
  it("renders info notification with status role", () => {
    render(
      <Notification
        variant="info"
        title="Notice"
        message="System maintenance scheduled tonight."
      />
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Notice")).toBeInTheDocument();
    expect(screen.getByText("System maintenance scheduled tonight.")).toBeInTheDocument();
  });

  it("renders error notification with alert role", () => {
    render(
      <Notification variant="error" title="Error" message="Failed to save changes." />
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("triggers onClose callback when dismiss button is clicked", () => {
    const handleClose = vi.fn();
    render(
      <Notification
        variant="success"
        message="Draft saved successfully."
        onClose={handleClose}
      />
    );

    const closeBtn = screen.getByRole("button", { name: "Dismiss notification" });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
