"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSafeAction } from "@/lib/safe-action";
import { requireAdmin } from "@/lib/auth";
import { ADMIN_ROUTES } from "@/constants/routes";
import { ALL_EDITOR_PERMISSIONS } from "@/constants/permissions";
import { ROLES } from "@/constants/roles";
import {
  createEditor,
  deleteEditor,
  getUserById,
  setEditorPermissions,
  updateUserDetails,
} from "../server/userStore";

const permissionList = z.array(z.enum(ALL_EDITOR_PERMISSIONS as [string, ...string[]]));

const nameField = z.string().trim().min(2, "Please enter a name (at least 2 characters)").max(100);
const emailField = z.string().trim().email("Please enter a valid email address");

const createEditorSchema = z.object({
  name: nameField,
  email: emailField,
  permissions: permissionList,
});

/**
 * Admin only: change the Admin's own name and email on the Profile page.
 * Editors can view their profile but not change it, so they get "Forbidden".
 */
export const updateOwnProfile = createSafeAction(
  z.object({ name: nameField, email: emailField }),
  async (details) => {
    const session = await requireAdmin();
    const user = updateUserDetails(session.user.id, details);
    revalidatePath("/admin", "layout");
    return user;
  }
);

/**
 * Admin only: save everything edited on an Editor's card in one go —
 * name, email and permissions. Details are checked (e.g. email not taken)
 * before anything is changed, so a rejected save changes nothing.
 */
export const updateEditorAccount = createSafeAction(
  z.object({
    id: z.string().min(1),
    name: nameField,
    email: emailField,
    permissions: permissionList,
  }),
  async ({ id, name, email, permissions }) => {
    await requireAdmin();
    if (getUserById(id)?.role !== ROLES.EDITOR) {
      throw new Error("Only Editor accounts can be changed here.");
    }
    updateUserDetails(id, { name, email }); // throws if the email is taken
    const editor = setEditorPermissions(id, permissions);
    revalidatePath("/admin", "layout");
    return editor;
  }
);

/** Admin only: change an Editor's name and email, at any time after creating it. */
export const updateEditorDetails = createSafeAction(
  z.object({ id: z.string().min(1), name: nameField, email: emailField }),
  async ({ id, ...details }) => {
    await requireAdmin();
    if (getUserById(id)?.role !== ROLES.EDITOR) {
      throw new Error("Only Editor accounts can be changed here.");
    }
    const editor = updateUserDetails(id, details);
    revalidatePath("/admin", "layout");
    return editor;
  }
);

/** Admin only: add an Editor account (the store enforces the 3-Editor limit). */
export const createEditorAccount = createSafeAction(createEditorSchema, async (input) => {
  await requireAdmin();
  const editor = createEditor(input);
  revalidatePath(ADMIN_ROUTES.USERS);
  return editor;
});

/** Admin only: delete an Editor account. The Admin account cannot be deleted. */
export const deleteEditorAccount = createSafeAction(
  z.object({ id: z.string().min(1) }),
  async ({ id }) => {
    const session = await requireAdmin();
    if (id === session.user.id) {
      throw new Error("You cannot delete your own account.");
    }
    deleteEditor(id);
    revalidatePath(ADMIN_ROUTES.USERS);
    return { id };
  }
);

/** Admin only: choose what an Editor is allowed to do. */
export const updateEditorPermissions = createSafeAction(
  z.object({ id: z.string().min(1), permissions: permissionList }),
  async ({ id, permissions }) => {
    await requireAdmin();
    const editor = setEditorPermissions(id, permissions);
    revalidatePath(ADMIN_ROUTES.USERS);
    return editor;
  }
);
