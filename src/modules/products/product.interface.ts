export type ProductStatus = "draft" | "published" | "archived";

export interface IProduct {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number;
  thumbnail: string;
  images: string[];
  category: string;
  seller: string;
  tags: string[];
  fileUrl: string;
  fileSize?: number;
  fileFormat?: string;
  status: ProductStatus;
  isFeatured: boolean;
  salesCount: number;
  averageRating: number;
  totalReviews: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateProductPayload {
  name: string;
  description: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number;
  thumbnail: string;
  images?: string[];
  category: string;
  tags?: string[];
  fileUrl: string;
  fileSize?: number;
  fileFormat?: string;
}

export interface IUpdateProductPayload {
  name?: string;
  description?: string;
  shortDescription?: string;
  price?: number;
  discountPrice?: number;
  thumbnail?: string;
  images?: string[];
  category?: string;
  tags?: string[];
  fileUrl?: string;
  fileSize?: number;
  fileFormat?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
}

export interface IProductQuery {
  search?: string;
  category?: string;
  seller?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
}