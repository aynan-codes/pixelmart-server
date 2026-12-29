export type PaymentStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "refunded";

export interface IPayment {
  user: string;
  order: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  checkoutSessionId: string;
  paymentMethod?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICreatePaymentPayload {
  orderId: string;
  saveCard?: boolean;
}

export interface ICreateCheckoutSessionResponse {
  checkoutSessionId: string;
  url: string;
  amount: number;
  currency: string;
}

export interface IVerifyCheckoutSessionPayload {
  sessionId: string;
}

export interface ISavedCard {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
}

export interface ISetupIntentResponse {
  setupIntentId: string;
  clientSecret: string;
  customerId: string;
}

export interface ISaveCardPayload {
  paymentMethodId: string;
}