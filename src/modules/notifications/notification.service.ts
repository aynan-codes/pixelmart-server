import Notification from "./notification.model";
import ApiError from "../../utils/ApiError";
import {
  ICreateNotificationPayload,
  INotificationQuery,
} from "./notification.interface";

// Create Notification
const createNotification = async (
  payload: ICreateNotificationPayload
) => {
  const notification = await Notification.create(payload);

  return notification;
};

// Get My Notifications
const getMyNotifications = async (
  userId: string,
  query: INotificationQuery
) => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    user: userId,
  };

  if (query.isRead !== undefined) {
    filter.isRead = query.isRead;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      user: userId,
      isRead: false,
    }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Mark Notification as Read
const markAsRead = async (
  userId: string,
  notificationId: string
) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      user: userId,
    },
    {
      isRead: true,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!notification) {
    throw new ApiError(404, "Notification not found.");
  }

  return notification;
};

// Mark All Notifications as Read
const markAllAsRead = async (userId: string) => {
  const result = await Notification.updateMany(
    {
      user: userId,
      isRead: false,
    },
    {
      isRead: true,
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

// Delete Notification
const deleteNotification = async (
  userId: string,
  notificationId: string
) => {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    user: userId,
  });

  if (!notification) {
    throw new ApiError(404, "Notification not found.");
  }

  return notification;
};

const notificationService = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};

export default notificationService;