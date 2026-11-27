import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getArticleBySlug,
  getArticlesByCategory,
  getLeadArticle,
  getMostReadArticles,
  searchArticles,
} from "../articleQueries";

const article = {
  id: "a1",
  slug: "test-story",
  title: "Test story",
  summary: "Summary",
  category: { id: "c1", slug: "politics", name: "Politics", nameSinhala: "දේශපාලන" },
  author: { id: "u1", name: "Reporter" },
  photographerCredit: null,
  coverImageUrl: null,
  publishedAt: "2026-10-14T08:30:00Z",
  viewCount: 10,
  likeCount: 2,
};

const fetchMock = vi.fn();

function respond(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })
  );
}

/** Path + query of the n-th fetch call, e.g. "/api/v1/articles?limit=5". */
function requested(n = 0): string {
  const url = new URL(fetchMock.mock.calls[n][0] as string);
  return url.pathname + url.search;
}

describe("article queries (FastAPI backend)", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lists a category's articles", async () => {
    respond(200, [article]);
    expect(await getArticlesByCategory("politics", 8)).toEqual([article]);
    expect(requested()).toBe("/api/v1/articles?category=politics&limit=8");
  });

  it("asks for the most-read list", async () => {
    respond(200, [article]);
    await getMostReadArticles(5);
    expect(requested()).toBe("/api/v1/articles/most-read?limit=5");
  });

  it("returns an empty list when the backend is down, so pages still render", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await getMostReadArticles()).toEqual([]);
  });

  it("returns no lead story when there are no articles", async () => {
    respond(404, { detail: "No published articles" });
    expect(await getLeadArticle()).toBeNull();
  });

  it("does not call the backend for an empty search", async () => {
    expect(await searchArticles("   ")).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("encodes Sinhala search terms", async () => {
    respond(200, []);
    await searchArticles("ක්‍රීඩා");
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get("q")).toBe("ක්‍රීඩා");
  });

  it("loads one article and adds topic tags", async () => {
    respond(200, { ...article, content: "Body" });
    const found = await getArticleBySlug("test-story");
    expect(found?.content).toBe("Body");
    expect(found?.topicTags).toContain("දේශපාලන");
  });

  it("returns null only when the article doesn't exist", async () => {
    respond(404, { detail: "Article not found" });
    expect(await getArticleBySlug("missing-story")).toBeNull();
  });

  it("raises other backend errors instead of showing 'not found'", async () => {
    respond(500, { detail: "boom" });
    await expect(getArticleBySlug("broken-story")).rejects.toThrow("500");
  });

  // View counting is tested with the other reader actions in
  // features/engagement/__tests__/engagementActions.test.ts.
});
