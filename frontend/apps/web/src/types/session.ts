import { UserRole } from "@/constants/roles";
import type { EditorPermission } from "@/constants/permissions";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  /** Editor permissions set by the Admin (empty for the Admin, who has all). */
  permissions: EditorPermission[];
  phone?: string | null;
}

export interface AuthSession {
  user: SessionUser;
  expires: string;
}
