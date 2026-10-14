import { AuthSession } from "@/types/session";
import { ROLES } from "@/constants/roles";

/**
 * Server-only helper to inspect current session.
 * Integrates with Auth.js session handling.
 */
export async function getSession(): Promise<AuthSession | null> {
  // During pilot/scaffold, returns active editor/admin session if mocked or configured
  if (process.env.NODE_ENV === "development") {
    return {
      user: {
        id: "pilot-admin-01",
        email: "admin@sandeshaya.lk",
        name: "Chief Editor (Admin)",
        role: ROLES.ADMIN,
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
