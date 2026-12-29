import Download from "./download.model";
import Order from "../orders/order.model";
import Product from "../products/product.model";
import ApiError from "../../utils/ApiError";

import {
  ICreateDownloadPayload,
  IDownloadQuery,
} from "./download.interface";

const createDownload = async (
  userId: string,
  payload: ICreateDownloadPayload
) => {
  // Find order
  const order = await Order.findById(payload.orderId);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  // Verify order ownership
  if (String(order.user) !== userId) {
    throw new ApiError(
      403,
      "You are not authorized to download this file."
    );
  }

  // Prevent downloads from cancelled orders
  if (order.status === "cancelled") {
    throw new ApiError(
      403,
      "Downloads are not available for cancelled orders."
    );
  }

  // Verify payment
  if (order.paymentStatus !== "paid") {
    throw new ApiError(
      403,
      "Payment is required before downloading."
    );
  }

  // Verify product belongs to the order
  const purchasedProduct = order.items.some(
    (item) => String(item.product) === payload.productId
  );

  if (!purchasedProduct) {
    throw new ApiError(
      403,
      "This product does not belong to your order."
    );
  }

  // Find product
  const product = await Product.findById(payload.productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  // Verify downloadable file exists
  if (
    typeof product.fileUrl !== "string" ||
    !product.fileUrl.trim()
  ) {
    throw new ApiError(
      404,
      "Download file is not available for this product."
    );
  }

  // Record download history
  const download = await Download.findOneAndUpdate(
    {
      user: userId,
      product: payload.productId,
      order: payload.orderId,
    },
    {
      $inc: { downloadCount: 1 },
      $set: { lastDownloadedAt: new Date() },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );

  return {
    downloadUrl: product.fileUrl,
    fileName: product.name,
    fileFormat: product.fileFormat,
    fileSize: product.fileSize,
    download,
  };
};

const getMyDownloads = async (
  userId: string,
  query: IDownloadQuery
) => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;

  const [downloads, total] = await Promise.all([
    Download.find({ user: userId })
      .sort({ lastDownloadedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Download.countDocuments({ user: userId }),
  ]);

  return {
    downloads,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const downloadService = {
  createDownload,
  getMyDownloads,
};

export default downloadService;