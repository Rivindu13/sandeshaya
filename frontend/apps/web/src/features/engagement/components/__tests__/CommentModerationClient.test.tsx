import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";

const moderateComment = vi.fn();
const deleteComment = vi.fn();
vi.mock("../../actions/moderationActions", () => ({
  moderateComment: (i: unknown) => moderateComment(i),
  deleteComment: (i: unknown) => deleteComment(i),
}));

import { CommentModerationClient } from "../CommentModerationClient";
import type { CmsComment } from "../../types";

const pending = (id: string, content: string): CmsComment => ({
  id,
  authorName: "Kasun",
  authorEmail: "kasun@example.com",
  content,
  createdAt: "2026-11-20T08:00:00Z",
  status: "pending",
  articleId: "a1",
  articleTitle: "Cricket final",
  articleSlug: "cricket-final",
  moderatedBy: null,
  moderatedAt: null,
});

const comments = [
  pending("11111111-1111-1111-1111-111111111111", "First comment\nwith two lines"),
  pending("22222222-2222-2222-2222-222222222222", "<script>alert(1)</script>"),
];
const stats = { pending: 2, approved: 5, rejected: 1 };

describe("CommentModerationClient", () => {
  beforeEach(() => {
    moderateComment.mockReset();
    deleteComment.mockReset();
  });

  it("lists waiting comments with writer, email and article", () => {
    render(<CommentModerationClient tab="pending" initialComments={comments} stats={stats} />);
    expect(screen.getAllByTestId("moderation-item")).toHaveLength(2);
    expect(screen.getByText("Waiting for review (2)")).toBeInTheDocument();
    expect(screen.getAllByText("kasun@example.com")[0]).toHaveAttribute("href", "mailto:kasun@example.com");
    expect(screen.getAllByText(/on “Cricket final”/)[0]).toHaveAttribute("href", "/article/cricket-final");
  });

  it("shows comment text as plain text, never as HTML", () => {
    const { container } = render(<CommentModerationClient tab="pending" initialComments={comments} stats={stats} />);
    expect(screen.getByText("<script>alert(1)</script>")).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
  });

  it("approving moves the comment out of the queue and updates the counts", async () => {
    moderateComment.mockResolvedValue({ success: true, data: { ...comments[0], status: "approved" } });
    render(<CommentModerationClient tab="pending" initialComments={comments} stats={stats} />);
    const first = screen.getAllByTestId("moderation-item")[0];
    fireEvent.click(within(first).getByRole("button", { name: "Approve" }));

    await waitFor(() => expect(screen.getAllByTestId("moderation-item")).toHaveLength(1));
    expect(moderateComment).toHaveBeenCalledWith({ id: comments[0].id, action: "approve" });
    expect(screen.getByText("Waiting for review (1)")).toBeInTheDocument();
    expect(screen.getByText("Approved (6)")).toBeInTheDocument();
  });

  it("asks before deleting", async () => {
    deleteComment.mockResolvedValue({ success: true, data: {} });
    render(<CommentModerationClient tab="pending" initialComments={comments} stats={stats} />);
    const first = screen.getAllByTestId("moderation-item")[0];
    fireEvent.click(within(first).getByRole("button", { name: "Delete" }));
    expect(deleteComment).not.toHaveBeenCalled();
    fireEvent.click(within(first).getByRole("button", { name: "Confirm delete" }));
    await waitFor(() => expect(screen.getAllByTestId("moderation-item")).toHaveLength(1));
  });

  it("shows the server's reason when a decision fails", async () => {
    moderateComment.mockResolvedValue({ success: false, error: "Your account does not have permission to do this." });
    render(<CommentModerationClient tab="pending" initialComments={comments} stats={stats} />);
    fireEvent.click(within(screen.getAllByTestId("moderation-item")[0]).getByRole("button", { name: "Reject" }));
    expect(await screen.findByText(/does not have permission/)).toBeInTheDocument();
    expect(screen.getAllByTestId("moderation-item")).toHaveLength(2);
  });
});
