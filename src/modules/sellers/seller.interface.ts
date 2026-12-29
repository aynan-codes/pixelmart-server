export interface ISeller {
  user: string;
  shopName: string;
  description: string;
  logo?: string;
  banner?: string;
  phone: string;
  address: string;
  isApproved: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateSellerPayload {
  shopName: string;
  description: string;
  logo?: string;
  banner?: string;
  phone: string;
  address: string;
}

export interface IUpdateSellerPayload {
  shopName?: string;
  description?: string;
  logo?: string;
  banner?: string;
  phone?: string;
  address?: string;
}

export interface ISellerQuery {
  search?: string;
  isApproved?: boolean;
  isActive?: boolean;
  page?: number;
  limit?: number;
}