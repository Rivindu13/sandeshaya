import { cookies } from "next/headers";
import { connection } from "next/server";
import { AuthSession } from "@/types/session";
import { ROLES } from "@/constants/roles";
import { hasPermission, type EditorPermission } from "@/constants/permissions";
import { getUserById } from "@/features/users/server/userStore";

/** Dev-only cookie that picks which CMS account you are working as. */
export const DEV_USER_COOKIE = "sandeshaya-dev-user";
const DEFAULT_DEV_USER_ID = "pilot-admin-01";

/**
 * Server-only helper to inspect current session.
 * Integrates with Auth.js session handling.
 *
 * During the pilot there is no real sign-in yet. In development you are
 * signed in as the Admin (the DEV_USER_COOKIE can pick another account; the
 * tests use it to act as an Editor). The account's
 * role and permissions are always read fresh from the user store, so changes
 * the Admin makes apply immediately, and deleted accounts lose access.
 */
export async function getSession(): Promise<AuthSession | null> {
  if (process.env.NODE_ENV === "development") {
    let userId = DEFAULT_DEV_USER_ID;
    try {
      // The session is per request: tell Next.js not to prerender it (this
      // also allows the Date.now() below during rendering).
      await connection();
    } catch {
      // Outside a request (e.g. tests) there is nothing to opt out of.
    }
    try {
      userId = (await cookies()).get(DEV_USER_COOKIE)?.value || DEFAULT_DEV_USER_ID;
    } catch {
      // Called outside a request (e.g. tests): use the default account.
    }

    // A deleted account falls back to the Admin so the dev CMS stays usable.
    const user = getUserById(userId) ?? getUserById(DEFAULT_DEV_USER_ID);
    if (!user) return null;

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
      },
      expires: new Date(Date.now() + 86400000).toISOString(),
    };
  }

  return null;
}

export async function requireAuth(requiredRole?: string): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized: Authentication required");
  }

  if (
    requiredRole &&
    session.user.role !== requiredRole &&
    session.user.role !== ROLES.ADMIN
  ) {
    throw new Error("Forbidden: Insufficient privileges");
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
