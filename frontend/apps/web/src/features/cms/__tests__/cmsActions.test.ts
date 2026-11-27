import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "editor-token" }), set: vi.fn(), delete: vi.fn() }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { deleteArticle, saveArticleDraft, transitionArticleState } from "../actions/cmsActions";

const EDITOR = {
  id: "u1", name: "Editor 1", email: "editor1@sandeshaya.lk", role: "editor",
  permissions: ["articles.write", "articles.submit"], createdAt: "", hasPassword: true,
};

let reply: { status: number; body?: unknown } = { status: 200 };
const calls: { method: string; path: string; body?: Record<string, unknown> }[] = [];

const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
  const path = new URL(url).pathname;
  if (path === "/api/v1/auth/me") return Response.json(EDITOR);
  calls.push({
    method: init.method ?? "GET",
    path,
    body: init.body ? JSON.parse(String(init.body)) : undefined,
  });
  return reply.status === 204
    ? new Response(null, { status: 204 })
    : Response.json(reply.body ?? { id: "a1", status: "draft" }, { status: reply.status });
});

const valid = {
  title: "ක්‍රිකට් අවසන් තරගය",
  slug: "",
  summary: "A summary long enough for the form.",
  categoryId: "sports",
  content: "The body of the article.",
};

describe("CMS article actions (FastAPI backend)", () => {
  beforeEach(() => {
    reply = { status: 200 };
    calls.length = 0;
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("creates a draft with the backend's field names", async () => {
    reply = { status: 201, body: { id: "a1", status: "draft" } };
    const res = await saveArticleDraft(valid);
    expect(res.success).toBe(true);
    expect(calls[0]).toMatchObject({ method: "POST", path: "/api/v1/cms/articles" });
    expect(calls[0].body).toMatchObject({ categorySlug: "sports", slug: null });
    expect(calls[0].body).not.toHaveProperty("categoryId");
    // Editors' forms don't send the lead-story flag at all.
    expect(calls[0].body).not.toHaveProperty("isLeadStory");
  });

  it("saves changes to an existing article with PATCH", async () => {
    await saveArticleDraft({ ...valid, id: "a1", slug: "cricket-final" });
    expect(calls[0]).toMatchObject({ method: "PATCH", path: "/api/v1/cms/articles/a1" });
    expect(calls[0].body?.slug).toBe("cricket-final");
  });

  it("rejects a bad slug before calling the backend", async () => {
    const res = await saveArticleDraft({ ...valid, slug: "Bad Slug!" });
    expect(res.success).toBe(false);
    expect(res.fieldErrors?.slug?.[0]).toMatch(/lowercase/);
    expect(calls).toHaveLength(0);
  });

  it("shows the backend's reason when a save is refused", async () => {
    reply = {
      status: 409,
      body: { detail: "The URL slug can't change after an article has been published, so links people shared keep working." },
    };
    const res = await saveArticleDraft({ ...valid, id: "a1", slug: "new-link" });
    expect(res.error).toMatch(/can't change after an article has been published/);
  });

  it("sends workflow actions with the reason", async () => {
    reply = { status: 200, body: { id: "a1", status: "rejected" } };
    await transitionArticleState({ articleId: "a1", action: "reject", reason: "Add a source." });
    expect(calls[0]).toEqual({
      method: "POST",
      path: "/api/v1/cms/articles/a1/transition",
      body: { action: "reject", reason: "Add a source." },
    });
  });

  it("passes on 'Only the Admin' when an Editor tries to publish", async () => {
    reply = { status: 403, body: { detail: "Only the Admin can approve, reject, publish or archive articles." } };
    const res = await transitionArticleState({ articleId: "a1", action: "publish" });
    expect(res.error).toMatch(/Only the Admin/);
  });

  it("deletes with DELETE", async () => {
    reply = { status: 204 };
    const res = await deleteArticle({ articleId: "a1" });
    expect(res.success).toBe(true);
    expect(calls[0]).toMatchObject({ method: "DELETE", path: "/api/v1/cms/articles/a1" });
  });
});
