import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const setArticleLike = vi.fn();
vi.mock("../../actions/engagementActions", () => ({
  setArticleLike: (i: unknown) => setArticleLike(i),
}));

import { LikeButton } from "../LikeButton";

describe("LikeButton", () => {
  beforeEach(() => setArticleLike.mockReset());

  it("remembers that this browser already liked the article", () => {
    render(<LikeButton articleSlug="a" initialLikeCount={4} initialLiked />);
    expect(screen.getByTestId("like-button")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("like-count")).toHaveTextContent("4");
  });

  it("updates at once, then shows the server's confirmed count", async () => {
    let resolve!: (v: unknown) => void;
    setArticleLike.mockReturnValue(new Promise((r) => (resolve = r)));
    render(<LikeButton articleSlug="a" initialLikeCount={4} />);

    fireEvent.click(screen.getByTestId("like-button"));
    expect(screen.getByTestId("like-count")).toHaveTextContent("5"); // optimistic
    resolve({ success: true, data: { liked: true, likeCount: 9 } }); // others liked meanwhile
    await waitFor(() => expect(screen.getByTestId("like-count")).toHaveTextContent("9"));
    expect(setArticleLike).toHaveBeenCalledWith({ articleSlug: "a", liked: true });
  });

  it("goes back and explains if the like couldn't be saved", async () => {
    setArticleLike.mockResolvedValue({ success: false, error: "Too many attempts" });
    render(<LikeButton articleSlug="a" initialLikeCount={4} />);
    fireEvent.click(screen.getByTestId("like-button"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many attempts");
    expect(screen.getByTestId("like-count")).toHaveTextContent("4");
    expect(screen.getByTestId("like-button")).toHaveAttribute("aria-pressed", "false");
  });
});
