import { ROLES } from "@/constants/roles";
import { MAX_EDITORS } from "@/constants/permissions";

/**
 * Authentication configuration matching security baseline:
 * one Admin plus up to MAX_EDITORS (3) Editor accounts.
 *
 * The live account list (and each Editor's permissions) is managed by the
 * Admin on the CMS "Users" page; see features/users/server/userStore.ts.
 * The accounts below are the pilot accounts the store starts with.
 */
export const authConfig = {
  maxEditors: MAX_EDITORS,
  authorizedAccounts: [
    { email: "admin@sandeshaya.lk", role: ROLES.ADMIN, name: "Admin" },
    { email: "editor1@sandeshaya.lk", role: ROLES.EDITOR, name: "Editor 1" },
    { email: "editor2@sandeshaya.lk", role: ROLES.EDITOR, name: "Editor 2" },
  ],
  sessionMaxAgeSeconds: 24 * 60 * 60, // 24 hours
};
