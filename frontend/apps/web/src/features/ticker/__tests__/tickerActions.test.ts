import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "desk-token" }), set: vi.fn(), delete: vi.fn() }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { createTickerItem, deleteTickerItem, setTickerItemActive } from "../actions/tickerActions";
import { getActiveTickerItems } from "../queries/tickerQueries";

let permissions = ["ticker.manage"];
let reply: Response;
const calls: { method: string; path: string; body?: Record<string, unknown> }[] = [];

const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
  const path = new URL(url).pathname;
  if (path === "/api/v1/auth/me") {
    return Response.json({ id: "u1", name: "Desk", email: "d@sandeshaya.lk", role: "editor", permissions });
  }
  calls.push({ method: init.method ?? "GET", path, body: init.body ? JSON.parse(String(init.body)) : undefined });
  return reply;
});

const ID = "3f2b8a4e-1c2d-4e5f-9a8b-7c6d5e4f3a2b";

describe("ticker actions and queries (FastAPI backend)", () => {
  beforeEach(() => {
    permissions = ["ticker.manage"];
    calls.length = 0;
    reply = Response.json({ id: ID, status: "live" }, { status: 201 });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it("creates an alert and turns 'expires in hours' into an end time", async () => {
    const before = Date.now();
    const res = await createTickerItem({ text: "Flash alert text", priority: 2, expiresInHours: 3 });
    expect(res.success).toBe(true);
    expect(calls[0]).toMatchObject({ method: "POST", path: "/api/v1/cms/ticker" });
    const ends = Date.parse(calls[0].body!.expiresAt as string);
    expect(ends - before).toBeGreaterThanOrEqual(3 * 3600_000 - 1000);
    expect(ends - before).toBeLessThanOrEqual(3 * 3600_000 + 5000);
    expect(calls[0].body).toMatchObject({ text: "Flash alert text", priority: 2, linkUrl: null });
  });

  it("refuses unsafe links before calling the backend", async () => {
    for (const linkUrl of ["javascript:alert(1)", "//evil.example", "http://plain.example"]) {
      const res = await createTickerItem({ text: "Alert with a link", linkUrl });
      expect(res.success).toBe(false);
    }
    expect(calls).toHaveLength(0);
  });

  it("needs the ticker permission", async () => {
    permissions = ["articles.write"];
    const res = await createTickerItem({ text: "Not allowed alert" });
    expect(res.error).toMatch(/permission/);
    expect(calls).toHaveLength(0);
  });

  it("pauses with PATCH and deletes with DELETE", async () => {
    reply = Response.json({ id: ID, isActive: false, status: "paused" });
    await setTickerItemActive({ id: ID, isActive: false });
    expect(calls[0]).toEqual({ method: "PATCH", path: `/api/v1/cms/ticker/${ID}`, body: { isActive: false } });

    reply = new Response(null, { status: 204 });
    expect((await deleteTickerItem({ id: ID })).success).toBe(true);
    expect(calls[1]).toMatchObject({ method: "DELETE", path: `/api/v1/cms/ticker/${ID}` });
  });

  it("the public ticker reads live alerts, and hides itself if the backend is down", async () => {
    reply = Response.json([{ id: ID, text: "Live alert", priority: 2, createdAt: "" }]);
    expect(await getActiveTickerItems()).toHaveLength(1);
    expect(calls.at(-1)?.path).toBe("/api/v1/ticker");

    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await getActiveTickerItems()).toEqual([]);
  });
});
