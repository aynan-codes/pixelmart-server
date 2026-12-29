import { Router, Request, Response, NextFunction } from "express";
import notificationController from "./notification.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import ApiError from "../../utils/ApiError";

const router = Router();

// Validate Notification ID
const checkNotificationId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = req.params.id as string;

  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    next(new ApiError(400, "Invalid notification ID."));
    return;
  }

  next();
};

// All routes require authentication
router.use(authMiddleware);

// Get my notifications
router.get(
  "/",
  notificationController.getMyNotifications
);

// Mark all notifications as read
router.patch(
  "/read-all",
  notificationController.markAllAsRead
);

// Mark a notification as read
router.patch(
  "/:id/read",
  checkNotificationId,
  notificationController.markAsRead
);

// Delete a notification
router.delete(
  "/:id",
  checkNotificationId,
  notificationController.deleteNotification
);

export default router;