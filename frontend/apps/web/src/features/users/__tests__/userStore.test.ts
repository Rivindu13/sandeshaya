import { describe, it, expect, beforeEach } from "vitest";
import {
  countEditors,
  createEditor,
  deleteEditor,
  getUserById,
  listUsers,
  resetUserStore,
  setEditorPermissions,
} from "../server/userStore";
import { DEFAULT_EDITOR_PERMISSIONS, hasPermission, MAX_EDITORS } from "@/constants/permissions";

describe("userStore", () => {
  beforeEach(() => resetUserStore());

  it("starts with one Admin and the two pilot Editors", () => {
    const users = listUsers();
    expect(users.filter((u) => u.role === "admin")).toHaveLength(1);
    expect(countEditors()).toBe(2);
  });

  it("allows at most three Editor accounts", () => {
    createEditor({ name: "Editor Three", email: "editor3@sandeshaya.lk" });
    expect(countEditors()).toBe(MAX_EDITORS);

    expect(() => createEditor({ name: "Editor Four", email: "editor4@sandeshaya.lk" })).toThrow(
      /up to 3 Editor accounts/
    );
    expect(countEditors()).toBe(3);
  });

  it("frees a slot when an Editor is deleted", () => {
    createEditor({ name: "Editor Three", email: "editor3@sandeshaya.lk" });
    deleteEditor("pilot-editor-01");
    expect(getUserById("pilot-editor-01")).toBeNull();
    expect(() => createEditor({ name: "Editor Four", email: "editor4@sandeshaya.lk" })).not.toThrow();
  });

  it("rejects duplicate emails, ignoring case and spaces", () => {
    expect(() => createEditor({ name: "Copy", email: "  Editor1@Sandeshaya.LK " })).toThrow(
      /already exists/
    );
  });

  it("gives new Editors the default permissions unless others are chosen", () => {
    const editor = createEditor({ name: "Editor Three", email: "editor3@sandeshaya.lk" });
    expect(editor.permissions).toEqual(DEFAULT_EDITOR_PERMISSIONS);
    expect(editor.role).toBe("editor");
  });

  it("never lets the Admin account be deleted or have its permissions edited", () => {
    expect(() => deleteEditor("pilot-admin-01")).toThrow(/Only Editor accounts/);
    expect(() => setEditorPermissions("pilot-admin-01", [])).toThrow(/Only Editor accounts/);
    expect(getUserById("pilot-admin-01")).not.toBeNull();
  });

  it("stores only known permissions, once each", () => {
    const editor = setEditorPermissions("pilot-editor-01", [
      "ticker.manage",
      "ticker.manage",
      "users.manage", // not an Editor permission
    ]);
    expect(editor.permissions).toEqual(["ticker.manage"]);
  });
});

describe("hasPermission", () => {
  it("gives the Admin every permission", () => {
    expect(hasPermission({ role: "admin", permissions: [] }, "ads.manage")).toBe(true);
  });

  it("gives Editors only what the Admin switched on", () => {
    const editor = { role: "editor" as const, permissions: ["articles.write" as const] };
    expect(hasPermission(editor, "articles.write")).toBe(true);
    expect(hasPermission(editor, "ads.manage")).toBe(false);
  });
});
