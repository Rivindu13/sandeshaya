export const ROLES = {
  ADMIN: "admin",
  EDITOR: "editor",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<UserRole, string> = {
  [ROLES.ADMIN]: "Administrator",
  [ROLES.EDITOR]: "Staff Editor",
};
