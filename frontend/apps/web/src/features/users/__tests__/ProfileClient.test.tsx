import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { CmsUser } from "../types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const updateOwnProfile = vi.fn();
vi.mock("../actions/userActions", () => ({
  updateOwnProfile: (i: unknown) => updateOwnProfile(i),
}));

import { ProfileClient } from "../components/ProfileClient";

const admin: CmsUser = {
  id: "pilot-admin-01",
  name: "Chief Editor (Admin)",
  email: "admin@sandeshaya.lk",
  role: "admin",
  permissions: [],
  createdAt: "",
};
const editor: CmsUser = {
  id: "pilot-editor-01",
  name: "Editor 1",
  email: "editor1@sandeshaya.lk",
  role: "editor",
  permissions: ["articles.write", "media.upload"],
  createdAt: "",
};

describe("ProfileClient", () => {
  beforeEach(() => {
    updateOwnProfile.mockReset();
    updateOwnProfile.mockResolvedValue({ success: true, data: admin });
  });

  it("lets the Admin edit and save their own name and email", async () => {
    render(<ProfileClient user={admin} />);

    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled(); // nothing changed yet

    fireEvent.change(screen.getByLabelText(/Full name/), { target: { value: "Nimal Perera" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "chief@sandeshaya.lk" } });
    fireEvent.click(save);

    await waitFor(() =>
      expect(updateOwnProfile).toHaveBeenCalledWith({
        name: "Nimal Perera",
        email: "chief@sandeshaya.lk",
      })
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Your profile has been updated.");
  });

  it("shows the Editor's name and email without any way to change them", () => {
    render(<ProfileClient user={editor} />);

    expect(screen.getByText("Editor 1")).toBeInTheDocument();
    expect(screen.getByText("editor1@sandeshaya.lk")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(screen.getByText(/Only the Admin can change your name or email/)).toBeInTheDocument();
  });

  it("lists which permissions the Admin has given the Editor", () => {
    render(<ProfileClient user={editor} />);

    expect(screen.getByText(/Write articles/).closest("li")).toHaveTextContent("allowed");
    expect(screen.getByText(/Advertisements/).closest("li")).toHaveTextContent("not allowed");
  });
});
