import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import type { CmsUser } from "../types";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const createEditorAccount = vi.fn();
const deleteEditorAccount = vi.fn();
const updateEditorAccount = vi.fn();
vi.mock("../actions/userActions", () => ({
  createEditorAccount: (i: unknown) => createEditorAccount(i),
  deleteEditorAccount: (i: unknown) => deleteEditorAccount(i),
  updateEditorAccount: (i: unknown) => updateEditorAccount(i),
}));

import { UserManagementClient } from "../components/UserManagementClient";

const admin: CmsUser = {
  id: "admin-1",
  name: "Chief Editor",
  email: "admin@sandeshaya.lk",
  role: "admin",
  permissions: [],
  createdAt: "",
};
const editor = (n: number): CmsUser => ({
  id: `editor-${n}`,
  name: `Editor ${n}`,
  email: `editor${n}@sandeshaya.lk`,
  role: "editor",
  permissions: ["articles.write"],
  createdAt: "",
});

const renderWithOneEditor = () => {
  render(<UserManagementClient users={[admin, editor(1)]} currentUserId="admin-1" />);
  return screen.getByTestId("editor-card");
};

describe("UserManagementClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createEditorAccount.mockResolvedValue({ success: true, data: editor(3) });
    deleteEditorAccount.mockResolvedValue({ success: true, data: { id: "editor-1" } });
    updateEditorAccount.mockResolvedValue({ success: true, data: editor(1) });
  });

  it("shows an Editor read-only until Edit is clicked", () => {
    const card = renderWithOneEditor();

    // Permission checkboxes show the current state but are locked
    expect(within(card).getByLabelText(/Write articles/)).toBeChecked();
    within(card)
      .getAllByRole("checkbox")
      .forEach((box) => expect(box).toBeDisabled());
    expect(within(card).queryByRole("textbox")).not.toBeInTheDocument();
    expect(within(card).queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });

  it("puts the Edit button to the left of Delete", () => {
    const card = renderWithOneEditor();
    const edit = within(card).getByRole("button", { name: "Edit Editor 1" });
    const del = within(card).getByRole("button", { name: "Delete Editor 1" });
    // Edit comes first in the document, so it sits to the left in the row
    expect(edit.compareDocumentPosition(del) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("lets the Admin change an Editor's name, email and permissions after clicking Edit", async () => {
    const card = renderWithOneEditor();
    fireEvent.click(within(card).getByRole("button", { name: "Edit Editor 1" }));

    within(card)
      .getAllByRole("checkbox")
      .forEach((box) => expect(box).toBeEnabled());
    const save = within(card).getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled(); // nothing changed yet

    fireEvent.change(within(card).getByLabelText(/Full name/), { target: { value: "Kasun Silva" } });
    fireEvent.change(within(card).getByLabelText(/Email/), { target: { value: "kasun@sandeshaya.lk" } });
    fireEvent.click(within(card).getByLabelText(/Advertisements/));
    fireEvent.click(save);

    await waitFor(() =>
      expect(updateEditorAccount).toHaveBeenCalledWith({
        id: "editor-1",
        name: "Kasun Silva",
        email: "kasun@sandeshaya.lk",
        permissions: ["articles.write", "ads.manage"],
      })
    );
    expect(await screen.findByText("Changes saved for Kasun Silva.")).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
  });

  it("throws away unsaved changes on Cancel", () => {
    const card = renderWithOneEditor();
    fireEvent.click(within(card).getByRole("button", { name: "Edit Editor 1" }));
    fireEvent.click(within(card).getByLabelText(/Advertisements/));
    fireEvent.click(within(card).getByRole("button", { name: "Cancel" }));

    expect(within(card).getByLabelText(/Advertisements/)).not.toBeChecked();
    expect(within(card).getByLabelText(/Advertisements/)).toBeDisabled();
    expect(updateEditorAccount).not.toHaveBeenCalled();
  });

  it("keeps the card in edit mode and shows the error if saving fails", async () => {
    updateEditorAccount.mockResolvedValue({
      success: false,
      error: "Another account already uses this email.",
    });
    const card = renderWithOneEditor();
    fireEvent.click(within(card).getByRole("button", { name: "Edit Editor 1" }));
    fireEvent.change(within(card).getByLabelText(/Email/), { target: { value: "editor2@sandeshaya.lk" } });
    fireEvent.click(within(card).getByRole("button", { name: "Save changes" }));

    expect(await within(card).findByRole("alert")).toHaveTextContent("already uses this email");
    expect(within(card).getByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });

  it("shows how many Editor slots are used", () => {
    render(<UserManagementClient users={[admin, editor(1), editor(2)]} currentUserId="admin-1" />);
    expect(screen.getByTestId("editor-count")).toHaveTextContent("2 / 3 Editor accounts");
    expect(screen.getByText("1 of 3 Editor slot left.")).toBeInTheDocument();
  });

  it("disables creating a fourth Editor", () => {
    render(
      <UserManagementClient
        users={[admin, editor(1), editor(2), editor(3)]}
        currentUserId="admin-1"
      />
    );
    expect(screen.getByRole("button", { name: "Create Editor" })).toBeDisabled();
    expect(screen.getByText(/All 3 Editor accounts are in use/)).toBeInTheDocument();
  });

  it("creates an Editor with the chosen permissions", async () => {
    render(<UserManagementClient users={[admin]} currentUserId="admin-1" />);
    const form = screen.getByRole("form", { name: "Create Editor account" });

    fireEvent.change(within(form).getByLabelText("Full name"), { target: { value: "Kasun" } });
    fireEvent.change(within(form).getByLabelText("Email"), { target: { value: "kasun@sandeshaya.lk" } });
    fireEvent.click(within(form).getByLabelText(/Breaking news ticker/));
    fireEvent.click(within(form).getByRole("button", { name: "Create Editor" }));

    await waitFor(() =>
      expect(createEditorAccount).toHaveBeenCalledWith({
        name: "Kasun",
        email: "kasun@sandeshaya.lk",
        permissions: ["articles.write", "articles.submit", "media.upload", "ticker.manage"],
      })
    );
    expect(refresh).toHaveBeenCalled();
  });

  it("asks for confirmation before deleting an Editor", async () => {
    render(<UserManagementClient users={[admin, editor(1)]} currentUserId="admin-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Delete Editor 1" }));
    expect(deleteEditorAccount).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toHaveTextContent("Delete Editor account?");

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    await waitFor(() => expect(deleteEditorAccount).toHaveBeenCalledWith({ id: "editor-1" }));
  });

  it("has no delete button for the Admin", () => {
    render(<UserManagementClient users={[admin]} currentUserId="admin-1" />);
    expect(screen.queryByRole("button", { name: /Delete Chief Editor/ })).not.toBeInTheDocument();
  });
});
