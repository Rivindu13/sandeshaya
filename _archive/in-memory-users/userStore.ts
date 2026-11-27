// Server-side only: imported by lib/auth and server actions, never by client components.
import { ROLES } from "@/constants/roles";
import {
  ALL_EDITOR_PERMISSIONS,
  DEFAULT_EDITOR_PERMISSIONS,
  MAX_EDITORS,
  type EditorPermission,
} from "@/constants/permissions";
import type { CmsUser } from "../types";

/**
 * CMS account store.
 *
 * The app has no database connection yet (all content is sample data), so
 * accounts are kept in server memory, seeded with the pilot accounts. Changes
 * last until the server restarts. Swap these functions for queries on the
 * calls to the FastAPI backend (backend/app/models/user.py) when it is connected; the rules
 * below (one Admin, at most three Editors, unique emails) stay the same.
 */

export class UserStoreError extends Error {}

const SEED_USERS: CmsUser[] = [
  {
    id: "pilot-admin-01",
    name: "Chief Editor (Admin)",
    email: "admin@sandeshaya.lk",
    role: ROLES.ADMIN,
    permissions: [],
    createdAt: "2026-10-01T00:00:00.000Z",
  },
  {
    id: "pilot-editor-01",
    name: "Editor 1",
    email: "editor1@sandeshaya.lk",
    role: ROLES.EDITOR,
    permissions: [...DEFAULT_EDITOR_PERMISSIONS],
    createdAt: "2026-10-01T00:00:00.000Z",
  },
  {
    id: "pilot-editor-02",
    name: "Editor 2",
    email: "editor2@sandeshaya.lk",
    role: ROLES.EDITOR,
    permissions: [...DEFAULT_EDITOR_PERMISSIONS],
    createdAt: "2026-10-01T00:00:00.000Z",
  },
];

// Kept on globalThis so dev-server hot reloads don't wipe the accounts.
const globalStore = globalThis as unknown as { __sandeshayaUsers?: CmsUser[] };

function users(): CmsUser[] {
  if (!globalStore.__sandeshayaUsers) {
    globalStore.__sandeshayaUsers = SEED_USERS.map((u) => ({ ...u, permissions: [...u.permissions] }));
  }
  return globalStore.__sandeshayaUsers;
}

const copy = (u: CmsUser): CmsUser => ({ ...u, permissions: [...u.permissions] });

/** Only for tests: put the store back to the seed accounts. */
export function resetUserStore(): void {
  globalStore.__sandeshayaUsers = undefined;
}

export function listUsers(): CmsUser[] {
  return users().map(copy);
}

export function getUserById(id: string): CmsUser | null {
  const user = users().find((u) => u.id === id);
  return user ? copy(user) : null;
}

export function countEditors(): number {
  return users().filter((u) => u.role === ROLES.EDITOR).length;
}

function cleanPermissions(permissions: readonly string[]): EditorPermission[] {
  // Keep only known permissions, once each, in a stable order.
  return ALL_EDITOR_PERMISSIONS.filter((p) => permissions.includes(p));
}

export function createEditor(input: {
  name: string;
  email: string;
  permissions?: readonly string[];
}): CmsUser {
  const email = input.email.trim().toLowerCase();

  if (countEditors() >= MAX_EDITORS) {
    throw new UserStoreError(
      `The CMS allows up to ${MAX_EDITORS} Editor accounts. Delete an Editor before adding another.`
    );
  }
  if (users().some((u) => u.email === email)) {
    throw new UserStoreError("An account with this email already exists.");
  }

  const editor: CmsUser = {
    id: `editor-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    email,
    role: ROLES.EDITOR,
    permissions: cleanPermissions(input.permissions ?? DEFAULT_EDITOR_PERMISSIONS),
    createdAt: new Date().toISOString(),
  };
  users().push(editor);
  return copy(editor);
}

function findEditor(id: string): CmsUser {
  const user = users().find((u) => u.id === id);
  if (!user) throw new UserStoreError("This account no longer exists.");
  if (user.role !== ROLES.EDITOR) {
    throw new UserStoreError("Only Editor accounts can be changed here.");
  }
  return user;
}

export function deleteEditor(id: string): void {
  findEditor(id);
  globalStore.__sandeshayaUsers = users().filter((u) => u.id !== id);
}

/**
 * Change an account's name and email (Admin's own profile, or an Editor's
 * details edited by the Admin; the actions decide who may call this).
 */
export function updateUserDetails(id: string, details: { name: string; email: string }): CmsUser {
  const user = users().find((u) => u.id === id);
  if (!user) throw new UserStoreError("This account no longer exists.");

  const email = details.email.trim().toLowerCase();
  if (users().some((u) => u.id !== id && u.email === email)) {
    throw new UserStoreError("Another account already uses this email.");
  }

  user.name = details.name.trim();
  user.email = email;
  return copy(user);
}

export function setEditorPermissions(id: string, permissions: readonly string[]): CmsUser {
  const editor = findEditor(id);
  editor.permissions = cleanPermissions(permissions);
  return copy(editor);
}
