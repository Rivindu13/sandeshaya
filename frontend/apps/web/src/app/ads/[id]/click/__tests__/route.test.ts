// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "existing-reader-id-1234567890" }), set: vi.fn(), delete: vi.fn() }),
  headers: async () => new Headers(),
}));

import { GET } from "../route";

const ID = "3f2b8a4e-1c2d-4e5f-9a8b-7c6d5e4f3a2b";
let reply: Response;
const fetchMock = vi.fn(async () => reply);

const click = (id = ID) =>
  GET(new NextRequest(`http://localhost:3000/ads/${id}/click`), { params: Promise.resolve({ id }) });

describe("GET /ads/[id]/click", () => {
  beforeEach(() => {
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("counts the click and redirects to the advertiser", async () => {
    reply = Response.json({ destinationUrl: "https://example.com/bank" });
    const res = await click();
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://example.com/bank");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(new URL(url).pathname).toBe(`/api/v1/ads/${ID}/click`);
    expect((init.headers as Record<string, string>)["X-Reader-Id"]).toBe("existing-reader-id-1234567890");
  });

  it("never redirects to anything but https or our own articles", async () => {
    for (const bad of ["javascript:alert(1)", "//evil.example", "http://plain.example"]) {
      reply = Response.json({ destinationUrl: bad });
      expect((await click()).headers.get("location")).toBe("http://localhost:3000/");
    }
  });

  it("sends readers home for a paused/ended ad or a bad id", async () => {
    reply = Response.json({ detail: "Ad not found." }, { status: 404 });
    expect((await click()).headers.get("location")).toBe("http://localhost:3000/");
    expect((await click("not-a-uuid")).headers.get("location")).toBe("http://localhost:3000/");
  });
});
