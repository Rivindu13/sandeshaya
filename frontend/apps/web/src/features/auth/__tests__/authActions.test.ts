import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const cookieJar = {
  get: vi.fn(() => ({ value: "session-token" }) as { value: string } | undefined),
  set: vi.fn(),
  delete: vi.fn(),
};
vi.mock("next/headers", () => ({
  cookies: async () => cookieJar,
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }),
}));
const redirectMock = vi.fn();
vi.mock("next/navigation", () => ({ redirect: (url: string) => redirectMock(url) }));

import {
  logout,
  requestPasswordReset,
  resetPassword,
  startLogin,
  verifyLoginCode,
} from "../actions/authActions";

const fetchMock = vi.fn();
const respond = (status: number, body?: unknown) =>
  fetchMock.mockResolvedValueOnce(
    status === 204 ? new Response(null, { status }) : Response.json(body ?? {}, { status })
  );
const sent = (n = 0) => {
  const [url, init] = fetchMock.mock.calls[n];
  return {
    path: new URL(url).pathname,
    method: init.method,
    headers: init.headers as Record<string, string>,
    body: init.body ? JSON.parse(init.body) : undefined,
  };
};

describe("staff login actions", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    cookieJar.set.mockClear();
    cookieJar.delete.mockClear();
    redirectMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("step 1 sends email + password and the reader's IP", async () => {
    respond(200, { challengeId: "c1", sentTo: "a***n@sandeshaya.lk", expiresInSeconds: 600 });
    const res = await startLogin({ email: " admin@sandeshaya.lk ", password: "secret" });
    expect(res).toMatchObject({ success: true, data: { challengeId: "c1" } });
    expect(sent()).toMatchObject({
      path: "/api/v1/auth/login",
      method: "POST",
      body: { email: "admin@sandeshaya.lk", password: "secret" },
      headers: { "X-Forwarded-For": "203.0.113.7" },
    });
  });

  it("shows the backend's message for a wrong password", async () => {
    respond(401, { detail: "Incorrect email or password." });
    const res = await startLogin({ email: "admin@sandeshaya.lk", password: "wrong" });
    expect(res.error).toBe("Incorrect email or password.");
  });

  it("step 2 stores the session in an HttpOnly cookie", async () => {
    respond(200, { token: "tok", expiresAt: "2026-11-21T10:00:00Z", user: {} });
    const res = await verifyLoginCode({
      challengeId: "3f2b8a4e-1c2d-4e5f-9a8b-7c6d5e4f3a2b",
      code: "123456",
    });
    expect(res.success).toBe(true);
    expect(cookieJar.set).toHaveBeenCalledWith(
      "sandeshaya_session",
      "tok",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" })
    );
  });

  it("does not set a cookie when the code is wrong", async () => {
    respond(401, { detail: "That code is wrong. 4 attempt(s) left." });
    const res = await verifyLoginCode({
      challengeId: "3f2b8a4e-1c2d-4e5f-9a8b-7c6d5e4f3a2b",
      code: "000000",
    });
    expect(res.error).toMatch(/4 attempt/);
    expect(cookieJar.set).not.toHaveBeenCalled();
  });

  it("checks the code format before calling the backend", async () => {
    const res = await verifyLoginCode({ challengeId: "not-a-uuid", code: "12ab" });
    expect(res.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("requires matching passwords of at least 10 characters", async () => {
    const short = await resetPassword({ token: "t".repeat(40), password: "short", confirm: "short" });
    const mismatch = await resetPassword({
      token: "t".repeat(40),
      password: "long enough password",
      confirm: "different password!",
    });
    expect(short.success).toBe(false);
    expect(mismatch.fieldErrors?.confirm).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sets a new password from the link", async () => {
    respond(204);
    const res = await resetPassword({
      token: "t".repeat(40),
      password: "long enough password",
      confirm: "long enough password",
    });
    expect(res.success).toBe(true);
    expect(sent().body).toEqual({ token: "t".repeat(40), password: "long enough password" });
  });

  it("asks for a reset link", async () => {
    respond(202, { message: "If that email belongs to a staff account, a reset link has been sent." });
    const res = await requestPasswordReset({ email: "editor1@sandeshaya.lk" });
    expect(res.data?.message).toMatch(/reset link/);
  });

  it("logout ends the backend session, clears the cookie and goes to login", async () => {
    respond(204);
    await logout();
    expect(sent()).toMatchObject({
      path: "/api/v1/auth/logout",
      headers: { Authorization: "Bearer session-token" },
    });
    expect(cookieJar.delete).toHaveBeenCalledWith("sandeshaya_session");
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });

  it("logout still signs out here if the backend is down", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await logout();
    expect(cookieJar.delete).toHaveBeenCalled();
    expect(redirectMock).toHaveBeenCalledWith("/admin/login");
  });
});
