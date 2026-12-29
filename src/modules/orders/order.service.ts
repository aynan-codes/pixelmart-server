import mongoose from "mongoose";
import Order from "./order.model";
import Product from "../products/product.model";
import ApiError from "../../utils/ApiError";
import notificationService from "../notifications/notification.service";

import {
  ICreateOrderPayload,
  IOrderQuery,
  IUpdateOrderStatusPayload,
} from "./order.interface";

const createOrder = async (
  userId: string,
  payload: ICreateOrderPayload
) => {
  const orderItems = [];
  let subtotal = 0;

  for (const item of payload.items) {
    const product = await Product.findOne({
      _id: item.product,
      status: "published",
    });

    if (!product) {
      throw new ApiError(
        404,
        `Product not found: ${item.product}`
      );
    }

    const price =
      product.discountPrice !== undefined &&
      product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

    orderItems.push({
      product: product._id.toString(),
      title: product.name,
      price,
      quantity: item.quantity,
    });

    subtotal += price * item.quantity;
  }

  // Normalize checkout shipping address
  const shippingAddress = {
    fullName:
      payload.shippingAddress.fullName ||
      payload.shippingAddress.name ||
      "",
    email: payload.shippingAddress.email,
    phone: payload.shippingAddress.phone,
    address: payload.shippingAddress.address,
    city: payload.shippingAddress.city,
    postalCode: payload.shippingAddress.postalCode,
    country: payload.shippingAddress.country,
  };

  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    total: subtotal,
    paymentMethod: payload.paymentMethod,
    paymentStatus: "unpaid",
    status: "pending",
  });

  // Create Order Notification
  try {
    await notificationService.createNotification({
      user: userId,
      title: "Order Placed Successfully",
      message: `Your order #${order._id} has been placed successfully.`,
      type: "order",
    });
  } catch (error) {
    console.error("Order notification creation failed:", error);
  }

  return order;
};

const getMyOrders = async (
  userId: string,
  query: IOrderQuery
) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));

  const filter: Record<string, unknown> = {
    user: userId,
  };

  if (query.status) filter.status = query.status;
  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getAllOrders = async (query: IOrderQuery) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));

  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;
  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getOrderById = async (
  orderId: string,
  userId: string,
  role: string
) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ApiError(400, "Invalid order ID.");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (role !== "admin" && order.user !== userId) {
    throw new ApiError(403, "You cannot access this order.");
  }

  return order;
};

const updateOrderStatus = async (
  orderId: string,
  payload: IUpdateOrderStatusPayload
) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (
    order.paymentMethod === "stripe" &&
    order.paymentStatus !== "paid"
  ) {
    throw new ApiError(
      400,
      "Cannot process an unpaid Stripe order."
    );
  }

  const previousStatus = order.status;

  order.status = payload.status;
  await order.save();

  // Notify buyer when order status changes
  if (previousStatus !== payload.status) {
    try {
      await notificationService.createNotification({
        user: order.user,
        title: "Order Status Updated",
        message: `Your order #${order._id} status has been changed to ${payload.status}.`,
        type: "order",
        link: `/dashboard/buyer/orders/${order._id}`,
      });
    } catch (error) {
      console.error("Order status notification failed:", error);
    }
  }

  return order;
};

const cancelOrder = async (
  orderId: string,
  userId: string,
  role: string
) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (role !== "admin" && order.user !== userId) {
    throw new ApiError(403, "You cannot cancel this order.");
  }

  if (
    order.status === "shipped" ||
    order.status === "delivered"
  ) {
    throw new ApiError(
      400,
      "This order cannot be cancelled."
    );
  }

  if (order.paymentStatus === "paid") {
    throw new ApiError(
      400,
      "Paid orders require a refund before cancellation."
    );
  }

  order.status = "cancelled";
  await order.save();

  return order;
};

const orderService = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};

export default orderService;