import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// The browser's cookies (reader id), and what the action sets.
let readerCookie: string | undefined;
const setCookie = vi.fn((name: string, value: string) => {
  if (name === "sandeshaya_reader") readerCookie = value;
});
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "sandeshaya_reader" && readerCookie ? { value: readerCookie } : undefined),
    set: setCookie,
    delete: vi.fn(),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.9" }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { recordView, setArticleLike, submitComment } from "../actions/engagementActions";
import { getApprovedComments, getLikeState } from "../queries/engagementQueries";

let reply: Response;
const sent: { method: string; path: string; headers: Record<string, string>; body?: unknown }[] = [];
const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
  sent.push({
    method: init.method ?? "GET",
    path: new URL(url).pathname,
    headers: init.headers as Record<string, string>,
    body: init.body ? JSON.parse(String(init.body)) : undefined,
  });
  return reply;
});

const goodComment = {
  articleSlug: "cricket-final",
  authorName: "Kasun",
  authorEmail: "kasun@example.com",
  content: "Great report, thanks!",
};

describe("reader actions (FastAPI backend)", () => {
  beforeEach(() => {
    readerCookie = undefined;
    setCookie.mockClear();
    sent.length = 0;
    reply = Response.json({});
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it("gives a new browser an HttpOnly reader cookie and sends it with the IP", async () => {
    reply = Response.json({ slug: "cricket-final", viewCount: 11, counted: true });
    const res = await recordView({ articleSlug: "cricket-final" });
    expect(res).toMatchObject({ success: true, data: { viewCount: 11, counted: true } });

    expect(setCookie).toHaveBeenCalledWith(
      "sandeshaya_reader",
      expect.stringMatching(/^[A-Za-z0-9_-]{32}$/),
      expect.objectContaining({ httpOnly: true, sameSite: "lax" })
    );
    expect(sent[0]).toMatchObject({
      method: "POST",
      path: "/api/v1/articles/cricket-final/view",
      headers: { "X-Reader-Id": readerCookie, "X-Forwarded-For": "203.0.113.9" },
    });
  });

  it("reuses the browser's existing reader id", async () => {
    readerCookie = "existing-reader-id-1234567890";
    reply = Response.json({ liked: true, likeCount: 5 });
    const res = await setArticleLike({ articleSlug: "cricket-final", liked: true });
    expect(res.data).toEqual({ liked: true, likeCount: 5 });
    expect(setCookie).not.toHaveBeenCalled();
    expect(sent[0]).toMatchObject({ method: "PUT", body: { liked: true } });
    expect(sent[0].headers["X-Reader-Id"]).toBe("existing-reader-id-1234567890");
  });

  it("sends a comment, including the hidden spam-trap field", async () => {
    reply = Response.json({ status: "pending", message: "Thanks" }, { status: 202 });
    const res = await submitComment({ ...goodComment, website: "" });
    expect(res.data?.status).toBe("pending");
    expect(sent[0].body).toEqual({
      authorName: "Kasun", authorEmail: "kasun@example.com", content: "Great report, thanks!", website: "",
    });
  });

  it("checks comments before calling the backend", async () => {
    const res = await submitComment({ ...goodComment, authorEmail: "nope", content: "Hi" });
    expect(res.success).toBe(false);
    expect(res.fieldErrors?.authorEmail).toBeDefined();
    expect(res.fieldErrors?.content).toBeDefined();
    expect(sent).toHaveLength(0);
  });

  it("explains rate limits in Sinhala and English", async () => {
    reply = Response.json({ detail: "Too many attempts." }, { status: 429 });
    const res = await submitComment(goodComment);
    expect(res.error).toMatch(/Too many attempts, please wait/);
  });

  it("page queries: like state needs a reader cookie; comments fail softly", async () => {
    expect(await getLikeState("cricket-final", 7)).toEqual({ liked: false, likeCount: 7 });
    expect(sent).toHaveLength(0); // no cookie yet: nothing to ask

    readerCookie = "existing-reader-id-1234567890";
    reply = Response.json({ liked: true, likeCount: 8 });
    expect(await getLikeState("cricket-final", 7)).toEqual({ liked: true, likeCount: 8 });

    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await getApprovedComments("cricket-final")).toEqual([]);
  });
});
