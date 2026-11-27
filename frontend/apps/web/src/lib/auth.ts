import { cache } from "react";
import { cookies, headers } from "next/headers";
import { AuthSession, SessionUser } from "@/types/session";
import { ROLES } from "@/constants/roles";
import { hasPermission, type EditorPermission } from "@/constants/permissions";
import { ApiError, apiFetch } from "@/lib/api-client";

/**
 * Staff sign-in sessions.
 *
 * After a successful login (password + emailed code) the backend issues a
 * random session token. It lives only in an HttpOnly cookie, so page scripts
 * can't read it, and every check here asks the backend, so role and
 * permission changes, deleted accounts and logouts apply immediately.
 */

export const SESSION_COOKIE = "sandeshaya_session";

/** What GET /api/v1/auth/me returns. */
interface MeResponse extends SessionUser {
  createdAt: string;
  hasPassword: boolean;
}

export async function getSessionToken(): Promise<string | null> {
  try {
    return (await cookies()).get(SESSION_COOKIE)?.value || null;
  } catch {
    return null; // Outside a request.
  }
}

/**
 * The signed-in staff account, or null. Cached per request, so the layout,
 * page guards and actions in one request share a single backend call.
 */
export const getSession = cache(async (): Promise<AuthSession | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    const me = await apiFetch<MeResponse>("/api/v1/auth/me", { token });
    return {
      user: {
        id: me.id,
        email: me.email,
        name: me.name,
        role: me.role,
        permissions: me.permissions,
        phone: me.phone,
      },
      token,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

/** Store the session token after login (HttpOnly; Secure outside development). */
export async function setSessionCookie(token: string, expiresAt: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The reader's IP, passed to the backend so login rate limits are per person. */
export async function clientIpHeader(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip");
    return ip ? { "X-Forwarded-For": ip } : {};
  } catch {
    return {};
  }
}

export async function requireAuth(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    throw new Error("Your session has ended. Please sign in again.");
  }
  return session;
}

/** Only the Admin may continue (e.g. managing Editor accounts). */
export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireAuth();
  if (session.user.role !== ROLES.ADMIN) {
    throw new Error("Forbidden: Only the Admin can do this.");
  }
  return session;
}

/** The Admin, or an Editor the Admin has given this permission. */
export async function requirePermission(permission: EditorPermission): Promise<AuthSession> {
  const session = await requireAuth();
  if (!hasPermission(session.user, permission)) {
    throw new Error("Forbidden: Your account does not have permission to do this.");
  }
  return session;
}
