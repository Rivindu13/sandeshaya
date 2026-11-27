// Server-side only: used by server components, never by client components.
import { apiFetch } from "@/lib/api-client";
import type { CmsUser } from "../types";

/** Admin only: every active CMS account (Admin first, then Editors). */
export async function listUsers(token: string): Promise<CmsUser[]> {
  return apiFetch<CmsUser[]>("/api/v1/admin/users", { token });
}

/** The signed-in account's own details. */
export async function getOwnAccount(token: string): Promise<CmsUser> {
  return apiFetch<CmsUser>("/api/v1/auth/me", { token });
}
