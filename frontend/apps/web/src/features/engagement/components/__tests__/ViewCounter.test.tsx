import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

const recordView = vi.fn();
vi.mock("../../actions/engagementActions", () => ({
  recordView: (i: unknown) => recordView(i),
}));

import { ViewCounter } from "../ViewCounter";

describe("ViewCounter", () => {
  beforeEach(() => {
    recordView.mockReset();
    recordView.mockResolvedValue({
      success: true,
      data: { articleSlug: "story", viewCount: 1421 },
    });
  });

  it("shows a Views tag and counts this visit once", async () => {
    render(<ViewCounter articleSlug="story" initialViewCount={1420} />);

    const tag = screen.getByTestId("view-counter");
    expect(tag).toHaveTextContent("1,420");
    expect(tag).toHaveTextContent("Views");

    await waitFor(() => expect(tag).toHaveTextContent("1,421"));
    expect(recordView).toHaveBeenCalledTimes(1);
    expect(recordView).toHaveBeenCalledWith({ articleSlug: "story" });
  });

  it("still counts only once in React strict mode", async () => {
    render(
      <React.StrictMode>
        <ViewCounter articleSlug="story" initialViewCount={1420} />
      </React.StrictMode>
    );
    await waitFor(() => expect(screen.getByTestId("view-counter")).toHaveTextContent("1,421"));
    expect(recordView).toHaveBeenCalledTimes(1);
  });
});
