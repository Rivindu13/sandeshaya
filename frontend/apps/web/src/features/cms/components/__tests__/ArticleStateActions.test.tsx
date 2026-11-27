import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const transition = vi.fn();
vi.mock("../../actions/cmsActions", () => ({
  transitionArticleState: (input: unknown) => transition(input),
  deleteArticle: vi.fn(),
}));
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

import { ArticleStateActions } from "../ArticleStateActions";

describe("ArticleStateActions", () => {
  beforeEach(() => {
    transition.mockReset();
    refresh.mockReset();
  });

  it("shows only the actions the backend allows", () => {
    render(<ArticleStateActions articleId="a1" allowedActions={["submit"]} />);
    expect(screen.getByRole("button", { name: "Submit for Review" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Publish/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Approve/ })).not.toBeInTheDocument();
  });

  it("shows the Admin's review buttons for a pending article", () => {
    render(<ArticleStateActions articleId="a1" allowedActions={["approve", "reject", "publish"]} />);
    expect(screen.getByRole("button", { name: "Approve Article" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish to Public Site" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send Back to Editor" })).toBeInTheDocument();
  });

  it("asks for a reason before sending an article back", async () => {
    transition.mockResolvedValue({ success: true, data: {} });
    render(<ArticleStateActions articleId="a1" allowedActions={["reject"]} />);

    fireEvent.click(screen.getByRole("button", { name: "Send Back to Editor" }));
    expect(transition).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Needs a quote." } });
    fireEvent.click(screen.getByRole("button", { name: "Send back" }));

    await waitFor(() =>
      expect(transition).toHaveBeenCalledWith({ articleId: "a1", action: "reject", reason: "Needs a quote." })
    );
    await waitFor(() => expect(refresh).toHaveBeenCalled());
  });

  it("waits for unsaved changes to be saved", () => {
    render(<ArticleStateActions articleId="a1" allowedActions={["submit"]} hasUnsavedChanges />);
    expect(screen.getByRole("button", { name: "Submit for Review" })).toBeDisabled();
    expect(screen.getByText("Save your changes first.")).toBeInTheDocument();
  });

  it("shows the backend's message when an action fails", async () => {
    transition.mockResolvedValue({ success: false, error: "You can't publish an article that is archived." });
    render(<ArticleStateActions articleId="a1" allowedActions={["publish"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Publish to Public Site" }));
    expect(await screen.findByText("You can't publish an article that is archived.")).toBeInTheDocument();
  });
});
