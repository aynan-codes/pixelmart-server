export interface IOrderItem {
  product: string;
  title: string;
  price: number;
  quantity: number;
}

export interface IShippingAddress {
  fullName: string;
  email?: string;
  phone: string;
  address: string;
  city?: string;
  postalCode?: string;
  country: string;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refunded";

export interface IOrder {
  user: string;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "stripe" | "cash";
  checkoutSessionId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreateOrderPayload {
  items: {
    product: string;
    quantity: number;
  }[];
  shippingAddress: {
    name?: string;
    fullName?: string;
    email?: string;
    phone: string;
    address: string;
    city?: string;
    postalCode?: string;
    country: string;
  };
  paymentMethod: "stripe" | "cash";
}

export interface IUpdateOrderStatusPayload {
  status: OrderStatus;
}

export interface IOrderQuery {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  page?: number;
  limit?: number;
}