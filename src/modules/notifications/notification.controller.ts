import { Request, Response, NextFunction } from "express";
import notificationService from "./notification.service";

const createNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await notificationService.createNotification(
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    let isRead: boolean | undefined;

    if (req.query.isRead === "true") {
      isRead = true;
    } else if (req.query.isRead === "false") {
      isRead = false;
    }

    const result = await notificationService.getMyNotifications(
      req.user!.userId,
      { page, limit, isRead }
    );

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await notificationService.markAsRead(
      req.user!.userId,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await notificationService.markAllAsRead(
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await notificationService.deleteNotification(
      req.user!.userId,
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

const notificationController = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};

export default notificationController;