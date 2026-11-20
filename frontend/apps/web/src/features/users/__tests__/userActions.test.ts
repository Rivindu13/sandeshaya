import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Which account the (dev) session belongs to, set per test via the cookie.
let sessionUserId = "pilot-admin-01";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => ({ value: sessionUserId }),
    set: vi.fn(),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import {
  createEditorAccount,
  deleteEditorAccount,
  updateEditorAccount,
  updateEditorDetails,
  updateEditorPermissions,
  updateOwnProfile,
} from "../actions/userActions";
import { saveArticleDraft } from "@/features/cms/actions/cmsActions";
import { requestUploadUrl } from "@/features/media/actions/mediaActions";
import { getUserById, resetUserStore } from "../server/userStore";

describe("user management actions", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "development");
    resetUserStore();
    sessionUserId = "pilot-admin-01";
  });
  afterEach(() => vi.unstubAllEnvs());

  it("lets the Admin create an Editor with chosen permissions", async () => {
    const res = await createEditorAccount({
      name: "Editor Three",
      email: "editor3@sandeshaya.lk",
      permissions: ["articles.write", "ticker.manage"],
    });
    expect(res.success).toBe(true);
    expect(res.data?.permissions).toEqual(["articles.write", "ticker.manage"]);
  });

  it("refuses a fourth Editor with a clear message", async () => {
    await createEditorAccount({ name: "Editor Three", email: "e3@sandeshaya.lk", permissions: [] });
    const res = await createEditorAccount({
      name: "Editor Four",
      email: "e4@sandeshaya.lk",
      permissions: [],
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/up to 3 Editor accounts/);
  });

  it("does not let an Editor create, delete or change Editor accounts", async () => {
    sessionUserId = "pilot-editor-01";

    const created = await createEditorAccount({
      name: "Sneaky",
      email: "sneaky@sandeshaya.lk",
      permissions: [],
    });
    const deleted = await deleteEditorAccount({ id: "pilot-editor-02" });
    const changed = await updateEditorPermissions({
      id: "pilot-editor-01",
      permissions: ["ads.manage"],
    });

    for (const res of [created, deleted, changed]) {
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Only the Admin/);
    }
    expect(getUserById("pilot-editor-02")).not.toBeNull();
    expect(getUserById("pilot-editor-01")?.permissions).not.toContain("ads.manage");
  });

  it("does not let the Admin delete their own account", async () => {
    const res = await deleteEditorAccount({ id: "pilot-admin-01" });
    expect(res.success).toBe(false);
    expect(getUserById("pilot-admin-01")).not.toBeNull();
  });

  it("applies permission changes to the Editor straight away", async () => {
    const article = {
      title: "A test article title",
      slug: "test-article",
      summary: "A summary that is long enough.",
      categoryId: "politics",
      content: "Body text that is long enough.",
    };

    sessionUserId = "pilot-editor-01";
    expect((await saveArticleDraft(article)).success).toBe(true);

    sessionUserId = "pilot-admin-01";
    await updateEditorPermissions({ id: "pilot-editor-01", permissions: [] });

    sessionUserId = "pilot-editor-01";
    const blocked = await saveArticleDraft(article);
    expect(blocked.success).toBe(false);
    expect(blocked.error).toMatch(/does not have permission/);

    const upload = await requestUploadUrl({
      filename: "a.jpg",
      mimeType: "image/jpeg",
      byteSize: 1000,
    });
    expect(upload.success).toBe(false);
  });

  it("signs a deleted Editor out of their Editor permissions", async () => {
    await deleteEditorAccount({ id: "pilot-editor-01" });
    sessionUserId = "pilot-editor-01";
    // In development a deleted account falls back to the Admin; it no longer
    // resolves to the Editor, so it can't act as them.
    const res = await updateEditorPermissions({ id: "pilot-editor-01", permissions: [] });
    expect(res.error).toMatch(/no longer exists/);
  });

  describe("profiles and account details", () => {
    it("lets the Admin change their own name and email", async () => {
      const res = await updateOwnProfile({ name: "Nimal Perera", email: "Chief@Sandeshaya.lk " });
      expect(res.success).toBe(true);
      const admin = getUserById("pilot-admin-01");
      expect(admin?.name).toBe("Nimal Perera");
      expect(admin?.email).toBe("chief@sandeshaya.lk");
    });

    it("does not let an Editor change their own name or email", async () => {
      sessionUserId = "pilot-editor-01";
      const res = await updateOwnProfile({ name: "New Name", email: "new@sandeshaya.lk" });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Only the Admin/);
      expect(getUserById("pilot-editor-01")?.name).toBe("Editor 1");
    });

    it("lets the Admin change an Editor's name and email after creating the account", async () => {
      const created = await createEditorAccount({
        name: "Editor Three",
        email: "e3@sandeshaya.lk",
        permissions: [],
      });
      const id = created.data!.id;

      const res = await updateEditorDetails({ id, name: "Kasun Silva", email: "kasun@sandeshaya.lk" });
      expect(res.success).toBe(true);
      expect(getUserById(id)).toMatchObject({ name: "Kasun Silva", email: "kasun@sandeshaya.lk" });
    });

    it("does not let an Editor change any Editor's details, including their own", async () => {
      sessionUserId = "pilot-editor-01";
      for (const id of ["pilot-editor-01", "pilot-editor-02"]) {
        const res = await updateEditorDetails({ id, name: "Changed", email: "changed@sandeshaya.lk" });
        expect(res.success).toBe(false);
        expect(res.error).toMatch(/Only the Admin/);
      }
    });

    it("keeps emails unique across accounts", async () => {
      const res = await updateEditorDetails({
        id: "pilot-editor-01",
        name: "Editor 1",
        email: "editor2@sandeshaya.lk",
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/already uses this email/);

      const own = await updateOwnProfile({ name: "Admin", email: "editor1@sandeshaya.lk" });
      expect(own.success).toBe(false);
    });

    it("can't be used to change the Admin through the Editor form", async () => {
      const res = await updateEditorDetails({
        id: "pilot-admin-01",
        name: "Hijacked",
        email: "x@sandeshaya.lk",
      });
      expect(res.success).toBe(false);
      expect(getUserById("pilot-admin-01")?.name).not.toBe("Hijacked");
    });

    it("saves an Editor's name, email and permissions together", async () => {
      const res = await updateEditorAccount({
        id: "pilot-editor-01",
        name: "Kasun Silva",
        email: "kasun@sandeshaya.lk",
        permissions: ["ads.manage"],
      });
      expect(res.success).toBe(true);
      expect(getUserById("pilot-editor-01")).toMatchObject({
        name: "Kasun Silva",
        email: "kasun@sandeshaya.lk",
        permissions: ["ads.manage"],
      });
    });

    it("changes nothing if the combined save is rejected", async () => {
      const before = getUserById("pilot-editor-01");
      const res = await updateEditorAccount({
        id: "pilot-editor-01",
        name: "Kasun Silva",
        email: "editor2@sandeshaya.lk", // already used by Editor 2
        permissions: [],
      });
      expect(res.success).toBe(false);
      expect(getUserById("pilot-editor-01")).toEqual(before);
    });

    it("does not let an Editor use the combined save", async () => {
      sessionUserId = "pilot-editor-01";
      const res = await updateEditorAccount({
        id: "pilot-editor-01",
        name: "Editor 1",
        email: "editor1@sandeshaya.lk",
        permissions: ["ads.manage", "ticker.manage"],
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Only the Admin/);
      expect(getUserById("pilot-editor-01")?.permissions).not.toContain("ads.manage");
    });

    it("rejects an invalid email", async () => {
      const res = await updateOwnProfile({ name: "Admin", email: "not-an-email" });
      expect(res.success).toBe(false);
      expect(res.fieldErrors?.email?.[0]).toMatch(/valid email/);
    });
  });
});
