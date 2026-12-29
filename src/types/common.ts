export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: "admin" | "seller" | "buyer";
}

export interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  search?: string;
}

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}