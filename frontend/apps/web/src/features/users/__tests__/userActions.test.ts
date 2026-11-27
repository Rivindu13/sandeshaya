import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// The session cookie the browser would send (null = signed out).
let sessionToken: string | null = "admin-token";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (sessionToken ? { value: sessionToken } : undefined),
    set: vi.fn(),
    delete: vi.fn(),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import {
  createEditorAccount,
  deleteEditorAccount,
  updateEditorAccount,
  updateOwnProfile,
} from "../actions/userActions";
import { saveArticleDraft } from "@/features/cms/actions/cmsActions";
import { deleteMediaAsset } from "@/features/media/actions/mediaActions";

const ADMIN = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Chief Editor",
  email: "admin@sandeshaya.lk",
  role: "admin",
  permissions: [] as string[],
  createdAt: "2026-10-01T00:00:00Z",
  hasPassword: true,
};
const EDITOR = {
  ...ADMIN,
  id: "22222222-2222-2222-2222-222222222222",
  name: "Editor 1",
  email: "editor1@sandeshaya.lk",
  role: "editor",
  permissions: ["articles.write"],
};
const ACCOUNTS: Record<string, typeof ADMIN> = { "admin-token": ADMIN, "editor-token": EDITOR };

/** Backend replies for anything other than GET /auth/me, set per test. */
let reply: { status: number; body?: unknown } = { status: 200, body: {} };
const calls: { method: string; path: string; token?: string; body?: unknown }[] = [];

const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
  const path = new URL(url).pathname;
  const method = init.method ?? "GET";
  const token = (init.headers as Record<string, string>)?.Authorization?.replace("Bearer ", "");

  if (path === "/api/v1/auth/me" && method === "GET") {
    const me = token ? ACCOUNTS[token] : undefined;
    return me
      ? Response.json(me)
      : Response.json({ detail: "Please sign in." }, { status: 401 });
  }

  calls.push({ method, path, token, body: init.body ? JSON.parse(String(init.body)) : undefined });
  return reply.status === 204
    ? new Response(null, { status: 204 })
    : Response.json(reply.body ?? {}, { status: reply.status });
});

describe("user management actions (FastAPI backend)", () => {
  beforeEach(() => {
    sessionToken = "admin-token";
    reply = { status: 200, body: {} };
    calls.length = 0;
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lets the Admin create an Editor; the backend gets the Admin's token", async () => {
    reply = { status: 201, body: { ...EDITOR, id: "new", permissions: ["ticker.manage"] } };
    const res = await createEditorAccount({
      name: "Editor Three",
      email: "editor3@sandeshaya.lk",
      permissions: ["ticker.manage"],
    });
    expect(res.success).toBe(true);
    expect(calls).toEqual([
      {
        method: "POST",
        path: "/api/v1/admin/users",
        token: "admin-token",
        body: { name: "Editor Three", email: "editor3@sandeshaya.lk", permissions: ["ticker.manage"] },
      },
    ]);
  });

  it("shows the backend's reason when it refuses (e.g. a fourth Editor)", async () => {
    reply = {
      status: 409,
      body: { detail: "The CMS allows up to 3 Editor accounts. Delete an Editor before adding another." },
    };
    const res = await createEditorAccount({ name: "Editor Four", email: "e4@sandeshaya.lk", permissions: [] });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/up to 3 Editor accounts/);
  });

  it("does not let an Editor create, delete or change accounts (nothing reaches the backend)", async () => {
    sessionToken = "editor-token";
    const results = [
      await createEditorAccount({ name: "Sneaky", email: "s@sandeshaya.lk", permissions: [] }),
      await deleteEditorAccount({ id: ADMIN.id }),
      await updateEditorAccount({ id: EDITOR.id, name: "Editor 1", email: EDITOR.email, permissions: ["ads.manage"] }),
      await updateOwnProfile({ name: "Hijacked", email: "x@sandeshaya.lk" }),
    ];
    for (const res of results) {
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Only the Admin/);
    }
    expect(calls).toHaveLength(0);
  });

  it("asks signed-out users to sign in again", async () => {
    sessionToken = null;
    const res = await createEditorAccount({ name: "Anyone", email: "a@sandeshaya.lk", permissions: [] });
    expect(res.error).toMatch(/sign in again/);
    expect(calls).toHaveLength(0);
  });

  it("treats a session the backend no longer accepts as signed out", async () => {
    sessionToken = "revoked-token";
    const res = await updateOwnProfile({ name: "Chief", email: "admin@sandeshaya.lk" });
    expect(res.error).toMatch(/sign in again/);
  });

  it("saves an Editor's card in one request", async () => {
    reply = { status: 200, body: { ...EDITOR, name: "Nimal" } };
    const res = await updateEditorAccount({
      id: EDITOR.id,
      name: " Nimal ",
      email: "nimal@sandeshaya.lk",
      permissions: ["ads.manage"],
    });
    expect(res.success).toBe(true);
    expect(calls[0]).toMatchObject({
      method: "PATCH",
      path: `/api/v1/admin/users/${EDITOR.id}`,
      body: { name: "Nimal", email: "nimal@sandeshaya.lk", permissions: ["ads.manage"] },
    });
  });

  it("rejects invalid details before calling the backend", async () => {
    const res = await updateOwnProfile({ name: "A", email: "not-an-email" });
    expect(res.success).toBe(false);
    expect(res.fieldErrors?.name).toBeDefined();
    expect(res.fieldErrors?.email).toBeDefined();
    expect(calls).toHaveLength(0);
  });

  it("won't let the Admin delete their own account", async () => {
    const res = await deleteEditorAccount({ id: ADMIN.id });
    expect(res.error).toMatch(/your own account/);
    expect(calls).toHaveLength(0);
  });

  it("deletes an Editor with DELETE", async () => {
    reply = { status: 204 };
    const res = await deleteEditorAccount({ id: EDITOR.id });
    expect(res).toMatchObject({ success: true, data: { id: EDITOR.id } });
    expect(calls[0]).toMatchObject({ method: "DELETE", path: `/api/v1/admin/users/${EDITOR.id}` });
  });

  it("shows a plain message when the backend is down", async () => {
    fetchMock.mockImplementationOnce(async () => Response.json(ADMIN)); // /auth/me ok
    fetchMock.mockImplementationOnce(async () => {
      throw new TypeError("fetch failed");
    });
    const res = await createEditorAccount({ name: "Editor Three", email: "e3@sandeshaya.lk", permissions: [] });
    expect(res.error).toMatch(/not reachable/);
  });

  it("applies Editor permissions to CMS actions", async () => {
    sessionToken = "editor-token"; // has articles.write only
    const draft = await saveArticleDraft({
      title: "A headline here",
      slug: "a-headline",
      summary: "A summary that is long enough",
      categoryId: "politics",
      content: "Body text long enough",
    });
    expect(draft.success).toBe(true);

    // Editor 1 has no "media.upload" permission, so media actions are refused.
    const upload = await deleteMediaAsset({ id: "3f2b8a4e-1c2d-4e5f-9a8b-7c6d5e4f3a2b" });
    expect(upload.success).toBe(false);
    expect(upload.error).toMatch(/permission/);
  });
});
