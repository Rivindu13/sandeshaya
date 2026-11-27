import type { UserRole } from "@/constants/roles";
import type { EditorPermission } from "@/constants/permissions";

export interface CmsUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Only used for Editors; the Admin implicitly has every permission. */
  permissions: EditorPermission[];
  createdAt: string;
  phone?: string | null;
  /** False until the person sets a password from their invite email. */
  hasPassword?: boolean;
}
