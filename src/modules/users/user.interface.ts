import { UserRole } from "../auth/auth.interface";

export interface IUpdateUserPayload {
  name?: string;
  profileImage?: string;
}

export interface IChangeUserRolePayload {
  role: UserRole;
}

export interface IUserQuery {
  search?: string;
  role?: UserRole;
  isBlocked?: boolean;
  page?: number;
  limit?: number;
}

export interface IAdminUpdateUserPayload {
  name?: string;
  role?: UserRole;
  isBlocked?: boolean;
  profileImage?: string;
}