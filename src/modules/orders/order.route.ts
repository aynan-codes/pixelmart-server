import { Router, Request, Response, NextFunction } from "express";
import orderController from "./order.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateCreateOrder,
  validateUpdateOrderStatus,
} from "./order.validation";

const router = Router();

const checkOrderId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = req.params.id as string;

  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    next(new ApiError(400, "Invalid order ID."));
    return;
  }

  next();
};

// All routes require authentication
router.use(authMiddleware);

// Buyer routes
router.post(
  "/",
  authorizeRoles("buyer"),
  validateMiddleware(validateCreateOrder),
  orderController.createOrder
);

router.get(
  "/my-orders",
  authorizeRoles("buyer"),
  orderController.getMyOrders
);

// Admin routes
router.get(
  "/",
  authorizeRoles("admin"),
  orderController.getAllOrders
);

router.patch(
  "/:id/status",
  authorizeRoles("admin"),
  checkOrderId,
  validateMiddleware(validateUpdateOrderStatus),
  orderController.updateOrderStatus
);

// Common routes
router.get(
  "/:id",
  checkOrderId,
  orderController.getOrderById
);

router.patch(
  "/:id/cancel",
  checkOrderId,
  orderController.cancelOrder
);

export default router;