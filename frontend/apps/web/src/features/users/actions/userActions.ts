"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requireAdmin } from "@/lib/auth";
import { apiFetch, userMessage } from "@/lib/api-client";
import { ADMIN_ROUTES } from "@/constants/routes";
import { ALL_EDITOR_PERMISSIONS } from "@/constants/permissions";
import type { CmsUser } from "../types";

/*
 * Admin-only account actions. Each one checks the session here (for a fast,
 * clear message) and the backend checks again, so the backend's rules (one
 * Admin, at most three Editors, unique emails) can't be bypassed.
 */

const permissionList = z.array(z.enum(ALL_EDITOR_PERMISSIONS as [string, ...string[]]));
const nameField = z.string().trim().min(2, "Please enter a name (at least 2 characters)").max(100);
const emailField = z.string().trim().email("Please enter a valid email address");

/** Run a backend call, turning its errors into messages staff can act on. */
async function call<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new Error(userMessage(error));
  }
}

/**
 * Admin only: change the Admin's own name and email on the Profile page.
 * Editors can view their profile but not change it, so they get "Forbidden".
 */
export const updateOwnProfile = createSafeAction(
  z.object({ name: nameField, email: emailField }),
  async (details) => {
    const { token } = await requireAdmin();
    const user = await call(() =>
      apiFetch<CmsUser>("/api/v1/auth/me", { method: "PATCH", token, json: details })
    );
    revalidatePath("/admin", "layout");
    return user;
  }
);

/**
 * Admin only: save everything edited on an Editor's card in one go —
 * name, email and permissions. The backend checks the details (e.g. email
 * not taken) before changing anything, so a rejected save changes nothing.
 */
export const updateEditorAccount = createSafeAction(
  z.object({
    id: z.string().min(1),
    name: nameField,
    email: emailField,
    permissions: permissionList,
  }),
  async ({ id, ...details }) => {
    const { token } = await requireAdmin();
    const editor = await call(() =>
      apiFetch<CmsUser>(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
        method: "PATCH",
        token,
        json: details,
      })
    );
    revalidatePath("/admin", "layout");
    return editor;
  }
);

/**
 * Admin only: add an Editor account. The backend enforces the 3-Editor limit
 * and emails the new Editor a link to set their own password.
 */
export const createEditorAccount = createSafeAction(
  z.object({ name: nameField, email: emailField, permissions: permissionList }),
  async (input) => {
    const { token } = await requireAdmin();
    const editor = await call(() =>
      apiFetch<CmsUser>("/api/v1/admin/users", { method: "POST", token, json: input })
    );
    revalidatePath(ADMIN_ROUTES.USERS);
    return editor;
  }
);

/** Admin only: delete an Editor account. The Admin account cannot be deleted. */
export const deleteEditorAccount = createSafeAction(
  z.object({ id: z.string().min(1) }),
  async ({ id }) => {
    const session = await requireAdmin();
    if (id === session.user.id) {
      throw new Error("You cannot delete your own account.");
    }
    await call(() =>
      apiFetch<void>(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
        token: session.token,
      })
    );
    revalidatePath(ADMIN_ROUTES.USERS);
    return { id };
  }
);
