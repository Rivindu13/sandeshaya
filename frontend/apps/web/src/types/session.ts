import { UserRole } from "@/constants/roles";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null;
}

export interface AuthSession {
  user: SessionUser;
  expires: string;
}
