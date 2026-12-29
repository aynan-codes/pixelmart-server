export interface IWishlist {
  user: string;
  products: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAddToWishlistPayload {
  productId: string;
}

export interface IWishlistQuery {
  page?: number;
  limit?: number;
}