import { Router } from "express";
import dashboardController from "./dashboard.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";

const router = Router();

// Admin Dashboard
router.get(
  "/stats",
  authMiddleware,
  authorizeRoles("admin"),
  dashboardController.getDashboardStats,
);

// Seller Dashboard
router.get(
  "/seller/stats",
  authMiddleware,
  authorizeRoles("seller"),
  dashboardController.getSellerDashboardStats,
);

// Seller Earnings
router.get(
  "/seller/earnings",
  authMiddleware,
  authorizeRoles("seller"),
  dashboardController.getSellerEarnings,
);

export default router;