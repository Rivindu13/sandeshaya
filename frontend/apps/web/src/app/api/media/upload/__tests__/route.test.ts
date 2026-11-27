// @vitest-environment node
// (This route runs on the server, so test it with Node's own FormData/File.)
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

let sessionToken: string | null = "editor-token";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (sessionToken ? { value: sessionToken } : undefined),
    set: vi.fn(),
    delete: vi.fn(),
  }),
  headers: async () => new Headers(),
}));

import { POST } from "../route";

const ACCOUNTS: Record<string, { permissions: string[] }> = {
  "editor-token": { permissions: ["articles.write", "media.upload"] },
  "writer-token": { permissions: ["articles.write"] },
};

let backendReply: Response;
const forwarded: { token?: string; form?: FormData }[] = [];

const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
  const path = new URL(url).pathname;
  const token = (init.headers as Record<string, string>)?.Authorization?.replace("Bearer ", "");
  if (path === "/api/v1/auth/me") {
    const account = token ? ACCOUNTS[token] : undefined;
    return account
      ? Response.json({ id: "u1", name: "Editor", email: "e@sandeshaya.lk", role: "editor", ...account })
      : Response.json({ detail: "Please sign in." }, { status: 401 });
  }
  forwarded.push({ token, form: init.body as FormData });
  return backendReply;
});

function uploadRequest(file?: File, credit?: string) {
  const form = new FormData();
  if (file) form.append("file", file);
  if (credit) form.append("creditLine", credit);
  return new NextRequest("http://localhost:3000/api/media/upload", { method: "POST", body: form });
}

const photo = () => new File([new Uint8Array(2048)], "stadium.jpg", { type: "image/jpeg" });

describe("POST /api/media/upload", () => {
  beforeEach(() => {
    sessionToken = "editor-token";
    forwarded.length = 0;
    backendReply = Response.json({ id: "m1", objectKey: "uploads/m1", url: "/media/m1/article.webp" }, { status: 201 });
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("forwards the file and credit to the backend with the staff member's token", async () => {
    const res = await POST(uploadRequest(photo(), "Photo Desk"));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ success: true, data: { objectKey: "uploads/m1" } });

    expect(forwarded).toHaveLength(1);
    expect(forwarded[0].token).toBe("editor-token");
    const sent = forwarded[0].form!.get("file") as File;
    expect(sent.name).toBe("stadium.jpg");
    expect(forwarded[0].form!.get("credit_line")).toBe("Photo Desk");
  });

  it("refuses signed-out visitors without calling the backend upload", async () => {
    sessionToken = null;
    const res = await POST(uploadRequest(photo()));
    expect(res.status).toBe(401);
    expect(forwarded).toHaveLength(0);
  });

  it("refuses Editors without the upload permission", async () => {
    sessionToken = "writer-token";
    const res = await POST(uploadRequest(photo()));
    expect(res.status).toBe(403);
    expect((await res.json()).error).toMatch(/permission/);
    expect(forwarded).toHaveLength(0);
  });

  it("explains when no file was sent", async () => {
    const res = await POST(uploadRequest());
    expect(res.status).toBe(400);
  });

  it("passes on the backend's reason for rejecting an image", async () => {
    backendReply = Response.json({ detail: "This file isn't a valid image, or it is damaged." }, { status: 422 });
    const res = await POST(uploadRequest(photo()));
    expect(res.status).toBe(422);
    expect((await res.json()).error).toBe("This file isn't a valid image, or it is damaged.");
  });
});
