import { ROLES } from "@/constants/roles";

/**
 * Authentication configuration matching security baseline:
 * 3 CMS accounts for the pilot (1 Admin, 2 Editors).
 */
export const authConfig = {
  authorizedAccounts: [
    { email: "admin@sandeshaya.lk", role: ROLES.ADMIN, name: "Admin" },
    { email: "editor1@sandeshaya.lk", role: ROLES.EDITOR, name: "Editor 1" },
    { email: "editor2@sandeshaya.lk", role: ROLES.EDITOR, name: "Editor 2" },
  ],
  sessionMaxAgeSeconds: 24 * 60 * 60, // 24 hours
};
