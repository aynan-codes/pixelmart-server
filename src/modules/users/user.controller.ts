import { Request, Response } from "express";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import ApiError from "../../utils/ApiError";
import userService from "./user.service";

// Get my profile
const getMyProfile = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.getMyProfile(req.user!.userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Profile retrieved successfully.",
    data: result,
  });
});

// Upload profile image
const uploadProfileImage = catchAsync(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(400, "Please select an image.");
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "uploads",
      "profile-images"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const extensions: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extension = extensions[req.file.mimetype];

    if (!extension) {
      throw new ApiError(400, "Unsupported image format.");
    }

    const filename = `${randomUUID()}${extension}`;
    const filePath = path.join(uploadDirectory, filename);

    await writeFile(filePath, req.file.buffer);

    const profileImage = `${req.protocol}://${req.get(
      "host"
    )}/uploads/profile-images/${filename}`;

    try {
      const result = await userService.updateMyProfile(
        req.user!.userId,
        { profileImage }
      );

      sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Profile image uploaded successfully.",
        data: result,
      });
    } catch (error) {
      await unlink(filePath).catch(() => undefined);
      throw error;
    }
  }
);

// Update my profile
const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.updateMyProfile(
    req.user!.userId,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Profile updated successfully.",
    data: result,
  });
});

// Get all users (Admin)
const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.getAllUsers({
    search: req.query.search as string | undefined,
    role: req.query.role as "admin" | "seller" | "buyer" | undefined,
    isBlocked:
      req.query.isBlocked === undefined
        ? undefined
        : req.query.isBlocked === "true",
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully.",
    data: result,
  });
});

// Get user by ID (Admin)
const getUserById = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.getUserById(req.params.id as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User retrieved successfully.",
    data: result,
  });
});

// Update user (Admin)
const updateUserByAdmin = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.updateUserByAdmin(
    req.params.id as string,
    req.body
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User updated successfully.",
    data: result,
  });
});

const userController = {
  getMyProfile,
  uploadProfileImage,
  updateMyProfile,
  getAllUsers,
  getUserById,
  updateUserByAdmin,
};

export default userController;