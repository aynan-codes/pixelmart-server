import ApiError from "../../utils/ApiError";
import {
  ICreateDownloadPayload,
  IDownloadQuery,
} from "./download.interface";

export const validateCreateDownload = (
  data: unknown
): ICreateDownloadPayload => {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new ApiError(400, "Invalid download request.");
  }

  const payload = data as Record<string, unknown>;

  if (
    Object.keys(payload).some(
      (key) => !["productId", "orderId"].includes(key)
    )
  ) {
    throw new ApiError(400, "Unexpected request fields.");
  }

  if (
    typeof payload.productId !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(payload.productId)
  ) {
    throw new ApiError(400, "Valid product ID is required.");
  }

  if (
    typeof payload.orderId !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(payload.orderId)
  ) {
    throw new ApiError(400, "Valid order ID is required.");
  }

  return {
    productId: payload.productId,
    orderId: payload.orderId,
  };
};

export const validateDownloadQuery = (
  query: Record<string, unknown>
): IDownloadQuery => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    throw new ApiError(400, "Invalid pagination parameters.");
  }

  return { page, limit };
};