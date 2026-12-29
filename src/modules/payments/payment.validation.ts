import mongoose from "mongoose";
import ApiError from "../../utils/ApiError";
import { ICreatePaymentPayload } from "./payment.interface";

export const validateCreatePayment = (
  data: unknown
): ICreatePaymentPayload => {
  if (!data || typeof data !== "object") {
    throw new ApiError(400, "Invalid payment data.");
  }

  const payload = data as Record<string, unknown>;

  if (
    typeof payload.orderId !== "string" ||
    !mongoose.Types.ObjectId.isValid(payload.orderId)
  ) {
    throw new ApiError(400, "Valid order ID is required.");
  }

  return {
    orderId: payload.orderId,
  };
};