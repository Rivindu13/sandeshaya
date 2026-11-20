import { describe, it, expect, beforeEach } from "vitest";
import {
  getArticleBySlug,
  getMostReadArticles,
  recordArticleView,
  resetViewCounts,
} from "../articleQueries";
import { recordView } from "@/features/engagement/actions/engagementActions";

describe("article view counts", () => {
  beforeEach(() => resetViewCounts());

  it("adds one view each time an article is opened", async () => {
    const before = (await getArticleBySlug("central-bank-reports-export-revenue-growth"))!.viewCount;
    expect(recordArticleView("central-bank-reports-export-revenue-growth")).toBe(before + 1);
    expect(recordArticleView("central-bank-reports-export-revenue-growth")).toBe(before + 2);
    expect((await getArticleBySlug("central-bank-reports-export-revenue-growth"))!.viewCount).toBe(
      before + 2
    );
  });

  it("ignores articles that don't exist", () => {
    expect(recordArticleView("no-such-article")).toBeNull();
  });

  it("lists the 5 most-viewed articles, most viewed first", async () => {
    const top = await getMostReadArticles(5);
    expect(top).toHaveLength(5);
    const counts = top.map((a) => a.viewCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("moves an article into the top 5 once it has enough views", async () => {
    const slug = "interview-young-scientists"; // starts with the fewest views
    expect((await getMostReadArticles(5)).map((a) => a.slug)).not.toContain(slug);

    const fifth = (await getMostReadArticles(5))[4].viewCount;
    const current = (await getArticleBySlug(slug))!.viewCount;
    for (let i = current; i <= fifth; i++) recordArticleView(slug);

    expect((await getMostReadArticles(5)).map((a) => a.slug)).toContain(slug);
  });

  it("records a view through the server action", async () => {
    const before = (await getArticleBySlug("colombo-ai-summit-2026-launches"))!.viewCount;
    const res = await recordView({ articleSlug: "colombo-ai-summit-2026-launches" });
    expect(res.success).toBe(true);
    expect(res.data?.viewCount).toBe(before + 1);

    const missing = await recordView({ articleSlug: "no-such-article" });
    expect(missing.success).toBe(false);
  });
});
