import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminLayout } from "../AdminLayout";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/types/session";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const adminUser: SessionUser = {
  id: "pilot-admin-01",
  email: "admin@sandeshaya.lk",
  name: "Chief Editor (Admin)",
  role: "admin",
  permissions: [],
};
const editorUser: SessionUser = {
  id: "pilot-editor-01",
  email: "editor1@sandeshaya.lk",
  name: "Editor 1",
  role: "editor",
  permissions: ["articles.write", "media.upload"],
};

describe("AdminLayout", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue("/admin");
  });

  it("renders desktop sidebar navigation items", () => {
    render(
      <AdminLayout currentUser={adminUser}>
        <div data-testid="admin-child">Dashboard Content</div>
      </AdminLayout>
    );

    expect(screen.getByText("සන්දේශය CMS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Articles/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Media Library/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ticker Manager/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ad Manager/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Users/ })).toBeInTheDocument();
    expect(screen.getByTestId("admin-child")).toBeInTheDocument();
    expect(screen.getByText("Chief Editor (Admin)")).toBeInTheDocument();
    expect(screen.getByTestId("role-badge")).toHaveTextContent("Admin");
    expect(screen.queryByText("Staff")).not.toBeInTheDocument();
  });

  it("shows an Editor only the pages the Admin allowed", () => {
    render(
      <AdminLayout currentUser={editorUser}>
        <div>Content</div>
      </AdminLayout>
    );

    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Articles/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Media Library/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Ticker Manager/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Ad Manager/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Users/ })).not.toBeInTheDocument();
    expect(screen.getByTestId("role-badge")).toHaveTextContent("Editor");
  });

  it("marks active admin route with aria-current='page'", () => {
    vi.mocked(usePathname).mockReturnValue("/admin/articles");
    render(
      <AdminLayout currentUser={adminUser}>
        <div>Articles List</div>
      </AdminLayout>
    );

    const articlesLink = screen.getByRole("link", { name: /Articles/ });
    expect(articlesLink).toHaveAttribute("aria-current", "page");
    expect(articlesLink.className).toContain("bg-primary");
  });

  it("opens mobile admin drawer when toggle button is clicked", () => {
    render(
      <AdminLayout>
        <div>Content</div>
      </AdminLayout>
    );

    const toggleBtn = screen.getByRole("button", { name: "Open admin sidebar" });
    fireEvent.click(toggleBtn);

    const mobileDialog = screen.getByRole("dialog", { name: "CMS Mobile Navigation" });
    expect(mobileDialog).toBeInTheDocument();
  });

  it("renders only children without sidebar when on /admin/login", () => {
    vi.mocked(usePathname).mockReturnValue("/admin/login");
    render(
      <AdminLayout>
        <div data-testid="login-content">Login Form</div>
      </AdminLayout>
    );

    expect(screen.getByTestId("login-content")).toBeInTheDocument();
    expect(screen.queryByText("සන්දේශය CMS")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Dashboard/ })).not.toBeInTheDocument();
  });
});
