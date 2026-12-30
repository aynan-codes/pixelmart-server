import express, { Application } from "express";
import cors from "cors";
import { env } from "./config/env";
import errorMiddleware from "./middlewares/error.middleware";
import notFoundMiddleware from "./middlewares/not-found.middleware";

// Controllers
import paymentController from "./modules/payments/payment.controller";

// Routes
import authRoutes from "./modules/auth/auth.route";
import userRoutes from "./modules/users/user.route";
import categoryRoutes from "./modules/categories/category.route";
import productRoutes from "./modules/products/product.route";
import wishlistRoutes from "./modules/wishlist/wishlist.route";
import reviewRoutes from "./modules/reviews/review.route";
import sellerRoutes from "./modules/sellers/seller.route";
import orderRoutes from "./modules/orders/order.route";
import paymentRoutes from "./modules/payments/payment.route";
import aiRoutes from "./modules/ai/ai.route";
import dashboardRoutes from "./modules/dashboard/dashboard.route";
import downloadRoutes from "./modules/downloads/download.route";
import notificationRoutes from "./modules/notifications/notification.route";

const app: Application = express();

// Middlewares
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://pixelmart-by-aynan.netlify.app",
    ],
    credentials: true,
  })
);

// Stripe Webhook (must be before express.json)
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  paymentController.handleStripeWebhook
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use("/uploads", express.static("uploads"));

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PixelMart Backend is running!",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/downloads", downloadRoutes);
app.use("/api/notifications", notificationRoutes);

// Error Handlers
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;