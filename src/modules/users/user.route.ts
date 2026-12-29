import { Router } from "express";
import userController from "./user.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import profileUpload from "../../middlewares/profile-upload.middleware";

import {
  validateUpdateProfile,
  validateAdminUpdateUser,
} from "./user.validation";

const router = Router();

// Logged-in user's profile
router.get(
  "/me",
  authMiddleware,
  userController.getMyProfile
);

// Upload profile image
router.post(
  "/me/profile-image",
  authMiddleware,
  profileUpload.single("image"),
  userController.uploadProfileImage
);

// Update logged-in user's profile
router.patch(
  "/me",
  authMiddleware,
  validateMiddleware(validateUpdateProfile),
  userController.updateMyProfile
);

// Admin: Manage users
router.get(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  userController.getAllUsers
);

router.get(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  userController.getUserById
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  validateMiddleware(validateAdminUpdateUser),
  userController.updateUserByAdmin
);

export default router;