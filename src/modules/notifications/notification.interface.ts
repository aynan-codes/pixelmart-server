export type NotificationType =
  | "order"
  | "payment"
  | "product"
  | "review"
  | "system";

export interface INotification {
  user: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateNotificationPayload {
  user: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}

export interface INotificationQuery {
  page?: number;
  limit?: number;
  isRead?: boolean;
}