export interface IDownload {
  user: string;
  product: string;
  order: string;
  downloadCount: number;
  lastDownloadedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateDownloadPayload {
  productId: string;
  orderId: string;
}

export interface IDownloadQuery {
  page?: number;
  limit?: number;
}