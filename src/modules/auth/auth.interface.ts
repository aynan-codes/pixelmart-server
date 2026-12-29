export type UserRole = "admin" | "seller" | "buyer";
export type RegisterRole = "seller" | "buyer";

export type AuthProvider = "email" | "google";

export interface IAuthUser {
  name: string;
  email: string;
  password?: string;
  profileImage?: string;
  role: UserRole;
  authProvider: AuthProvider;
  googleId?: string;
  stripeCustomerId?: string;
  isVerified: boolean;
  isBlocked: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IGoogleLoginPayload {
  idToken: string;
  role?: RegisterRole;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  role: RegisterRole;
}