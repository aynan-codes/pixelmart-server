import Stripe from "stripe";
import { env } from "../../config/env";
import ApiError from "../../utils/ApiError";
import Order from "../orders/order.model";
import Payment from "./payment.model";
import AuthUser from "../auth/auth.model";
import notificationService from "../notifications/notification.service";
import { ICreatePaymentPayload } from "./payment.interface";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

// Get or Create Stripe Customer
const getOrCreateStripeCustomer = async (userId: string) => {
  const user = await AuthUser.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.stripeCustomerId) {
    try {
      const customer = await stripe.customers.retrieve(
        user.stripeCustomerId
      );

      if (!customer.deleted) {
        return customer;
      }
    } catch {
      // Create a new customer if unavailable.
    }
  }

  const customer = await stripe.customers.create({
    name: user.name,
    email: user.email,
    metadata: { userId },
  });

  user.stripeCustomerId = customer.id;
  await user.save();

  return customer;
};

// Create Setup Intent for Saved Cards
const createSetupIntent = async (userId: string) => {
  const customer = await getOrCreateStripeCustomer(userId);

  const setupIntent = await stripe.setupIntents.create({
    customer: customer.id,
    usage: "off_session",
    metadata: { userId },
  });

  if (!setupIntent.client_secret) {
    throw new ApiError(500, "Unable to create Setup Intent.");
  }

  return {
    setupIntentId: setupIntent.id,
    clientSecret: setupIntent.client_secret,
    customerId: customer.id,
  };
};

// Get Saved Cards
const getSavedCards = async (userId: string) => {
  const user = await AuthUser.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (!user.stripeCustomerId) {
    return [];
  }

  const paymentMethods = await stripe.paymentMethods.list({
    customer: user.stripeCustomerId,
    type: "card",
  });

  const customer = await stripe.customers.retrieve(
    user.stripeCustomerId
  );

  const defaultPaymentMethod = !customer.deleted
    ? customer.invoice_settings.default_payment_method
    : null;

  const defaultPaymentMethodId =
    typeof defaultPaymentMethod === "string"
      ? defaultPaymentMethod
      : defaultPaymentMethod?.id;

  return paymentMethods.data.map((method) => {
    const card = method.card!;

    return {
      id: method.id,
      brand: card.brand,
      last4: card.last4,
      expMonth: card.exp_month,
      expYear: card.exp_year,
      isDefault: method.id === defaultPaymentMethodId,
    };
  });
};

// Delete Saved Card
const deleteSavedCard = async (
  userId: string,
  paymentMethodId: string
) => {
  const user = await AuthUser.findById(userId);

  if (!user || !user.stripeCustomerId) {
    throw new ApiError(404, "Stripe Customer not found.");
  }

  const paymentMethod = await stripe.paymentMethods.retrieve(
    paymentMethodId
  );

  const customerId =
    typeof paymentMethod.customer === "string"
      ? paymentMethod.customer
      : paymentMethod.customer?.id;

  if (customerId !== user.stripeCustomerId) {
    throw new ApiError(
      403,
      "You cannot delete another user's card."
    );
  }

  await stripe.paymentMethods.detach(paymentMethodId);

  return {
    success: true,
    message: "Saved card removed successfully.",
  };
};

// Create Stripe Checkout Session
const createCheckoutSession = async (
  userId: string,
  payload: ICreatePaymentPayload
) => {
  const order = await Order.findOne({
    _id: payload.orderId,
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (order.paymentMethod !== "stripe") {
    throw new ApiError(400, "This order does not use Stripe payment.");
  }

  if (order.paymentStatus === "paid") {
    throw new ApiError(400, "This order is already paid.");
  }

  if (order.status === "cancelled") {
    throw new ApiError(400, "Cannot pay for a cancelled order.");
  }

  // Stripe minimum payment amount
  if (order.total < 0.5) {
    throw new ApiError(
      400,
      "Minimum Stripe payment amount is $0.50."
    );
  }

  const amount = Math.round(order.total * 100);

  // Reuse existing session only if currency and amount match
  if (order.checkoutSessionId) {
    const existingSession = await stripe.checkout.sessions.retrieve(
      order.checkoutSessionId
    );

    if (
      existingSession.status === "open" &&
      existingSession.url
    ) {
      if (
        existingSession.currency === "usd" &&
        existingSession.amount_total === amount
      ) {
        return {
          checkoutSessionId: existingSession.id,
          url: existingSession.url,
          amount: order.total,
          currency: "usd",
        };
      }

      // Expire old session if currency or amount does not match
      await stripe.checkout.sessions.expire(existingSession.id);
    }
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",

    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "PixelMart Order",
            description: `Order #${order._id}`,
          },
          unit_amount: amount,
        },
        quantity: 1,
      },
    ],

    metadata: {
      orderId: order._id.toString(),
      userId,
    },

    payment_intent_data: {
      metadata: {
        orderId: order._id.toString(),
        userId,
      },
    },

    client_reference_id: order._id.toString(),

    success_url:
      `${env.CLIENT_URL}/payment/success` +
      `?session_id={CHECKOUT_SESSION_ID}` +
      `&orderId=${order._id}`,

    cancel_url:
      `${env.CLIENT_URL}/payment/cancelled` +
      `?orderId=${order._id}`,
  });

  if (!session.url) {
    throw new ApiError(
      500,
      "Unable to create Stripe Checkout Session."
    );
  }

  await Payment.findOneAndUpdate(
    {
      order: order._id.toString(),
      status: "pending",
    },
    {
      user: userId,
      order: order._id.toString(),
      amount: order.total,
      currency: "usd",
      status: "pending",
      checkoutSessionId: session.id,
      paymentMethod: "Stripe",
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  order.checkoutSessionId = session.id;
  await order.save();

  return {
    checkoutSessionId: session.id,
    url: session.url,
    amount: order.total,
    currency: "usd",
  };
};

// Notify Buyer About Successful Payment
const notifyPaymentSuccess = async (
  userId: string,
  orderId: string,
  amount: number
) => {
  try {
    await notificationService.createNotification({
      user: userId,
      title: "Payment Successful",
      message: `Your payment of $${amount.toFixed(2)} for order #${orderId} was successful.`,
      type: "payment",
      link: `/dashboard/buyer/orders/${orderId}`,
    });
  } catch (error) {
    console.error("Payment notification creation failed:", error);
  }
};

// Verify Stripe Checkout Session
const verifyCheckoutSession = async (
  userId: string,
  sessionId: string
) => {
  if (!sessionId || typeof sessionId !== "string") {
    throw new ApiError(400, "Checkout Session ID is required.");
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (
    session.metadata?.userId !== userId ||
    !session.metadata?.orderId
  ) {
    throw new ApiError(403, "Payment verification failed.");
  }

  const order = await Order.findOne({
    _id: session.metadata.orderId,
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (order.paymentStatus === "paid") {
    return {
      orderId: order._id.toString(),
      paymentStatus: "paid",
      status: "succeeded",
      message: "Payment already verified.",
    };
  }

  if (order.status === "cancelled") {
    throw new ApiError(
      400,
      "Cannot verify payment for a cancelled order."
    );
  }

  if (
    order.checkoutSessionId &&
    order.checkoutSessionId !== session.id
  ) {
    throw new ApiError(
      400,
      "Checkout Session does not match this order."
    );
  }

  if (
    session.mode !== "payment" ||
    session.client_reference_id !== order._id.toString() ||
    session.amount_total !== Math.round(order.total * 100) ||
    session.currency !== "usd"
  ) {
    throw new ApiError(
      400,
      "Payment details do not match the order."
    );
  }

  const payment = await Payment.findOne({
    checkoutSessionId: session.id,
    order: order._id.toString(),
    user: userId,
  });

  if (!payment) {
    throw new ApiError(404, "Payment record not found.");
  }

  if (session.payment_status !== "paid") {
    return {
      orderId: order._id.toString(),
      paymentStatus: "unpaid",
      status: session.payment_status,
      message: "Payment has not been completed.",
    };
  }

  // Update Payment Record
  payment.status = "succeeded";

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

  if (paymentIntentId) {
    const paymentIntent = await stripe.paymentIntents.retrieve(
      paymentIntentId
    );

    const method = paymentIntent.payment_method;

    if (method) {
      payment.paymentMethod =
        typeof method === "string" ? "Stripe" : method.type;
    }
  }

  await payment.save();

  // Update Order only after Stripe confirms payment
  order.paymentStatus = "paid";
  await order.save();

  await notifyPaymentSuccess(
    userId,
    order._id.toString(),
    payment.amount
  );

  return {
    orderId: order._id.toString(),
    paymentStatus: "paid",
    status: "succeeded",
    message: "Payment verified successfully.",
  };
};

// Get All Payments (Admin)
const getAllPayments = async (query: {
  page?: string;
  limit?: string;
  status?: string;
}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

  const allowedStatuses = [
    "pending",
    "succeeded",
    "failed",
    "cancelled",
    "refunded",
  ];

  const filter: Record<string, unknown> = {};

  if (query.status && allowedStatuses.includes(query.status)) {
    filter.status = query.status;
  }

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Payment.countDocuments(filter),
  ]);

  const userIds = [...new Set(payments.map((payment) => payment.user))];
  const orderIds = [...new Set(payments.map((payment) => payment.order))];

  const [users, orders] = await Promise.all([
    AuthUser.find({ _id: { $in: userIds } })
      .select("name email")
      .lean(),

    Order.find({ _id: { $in: orderIds } })
      .select("shippingAddress items")
      .lean(),
  ]);

  const userMap = new Map(
    users.map((user) => [user._id.toString(), user])
  );

  const orderMap = new Map(
    orders.map((order) => [order._id.toString(), order])
  );

  const formattedPayments = payments.map((payment) => {
    const user = userMap.get(payment.user);
    const order = orderMap.get(payment.order);

    return {
      id: payment._id.toString(),
      checkoutSessionId: payment.checkoutSessionId,
      orderId: payment.order,
      customer: user?.name || "Unknown Customer",
      email: user?.email || "",
      method: payment.paymentMethod || "Stripe",
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      date: payment.createdAt,
      shippingAddress: order?.shippingAddress || null,
      items: order?.items || [],
    };
  });

  return {
    payments: formattedPayments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Handle Stripe Webhook Events
const handleWebhookEvent = async (event: Stripe.Event) => {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status !== "paid") {
        return;
      }

      const orderId = session.metadata?.orderId;
      const userId = session.metadata?.userId;

      if (!orderId || !userId) {
        return;
      }

      const order = await Order.findOne({
        _id: orderId,
        user: userId,
        checkoutSessionId: session.id,
        paymentStatus: { $ne: "paid" },
      });

      if (!order) {
        return;
      }

      if (
        session.amount_total !== Math.round(order.total * 100) ||
        session.currency !== "usd"
      ) {
        console.error("Stripe webhook amount mismatch:", session.id);
        return;
      }

      const payment = await Payment.findOne({
        checkoutSessionId: session.id,
        order: order._id.toString(),
        user: userId,
      });

      if (!payment) {
        return;
      }

      payment.status = "succeeded";
      await payment.save();

      order.paymentStatus = "paid";
      await order.save();

      await notifyPaymentSuccess(
        userId,
        order._id.toString(),
        payment.amount
      );

      break;
    }

    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;

      const payment = await Payment.findOneAndUpdate(
        {
          checkoutSessionId: session.id,
          status: "pending",
        },
        {
          status:
            event.type === "checkout.session.expired"
              ? "cancelled"
              : "failed",
        },
        { new: true }
      );

      if (payment) {
        try {
          await notificationService.createNotification({
            user: payment.user,
            title: "Payment Failed",
            message: `Your payment for order #${payment.order} could not be completed. Please try again.`,
            type: "payment",
          });
        } catch (error) {
          console.error(
            "Payment failure notification failed:",
            error
          );
        }
      }

      break;
    }

    default:
      break;
  }
};

// Verify Stripe Webhook Signature
const verifyStripeWebhook = (
  payload: Buffer,
  signature: string
): Stripe.Event => {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    env.STRIPE_WEBHOOK_SECRET
  );
};

const paymentService = {
  createCheckoutSession,
  verifyCheckoutSession,
  createSetupIntent,
  getSavedCards,
  deleteSavedCard,
  getAllPayments,
  handleWebhookEvent,
  verifyStripeWebhook,
};

export default paymentService;