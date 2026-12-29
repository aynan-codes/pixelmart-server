export interface IReview {
  product: string;
  user: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateReviewPayload {
  product: string;
  rating: number;
  comment: string;
}

export interface IUpdateReviewPayload {
  rating?: number;
  comment?: string;
}

export interface IReviewQuery {
  product?: string;
  user?: string;
  rating?: number;
  page?: number;
  limit?: number;
}