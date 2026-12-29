import { Router, Request, Response, NextFunction } from "express";
import categoryController from "./category.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateCreateCategory,
  validateUpdateCategory,
  validateCategoryId,
} from "./category.validation";

const router = Router();

// Validate Category ID
const checkCategoryId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!validateCategoryId(req.params.id as string)) {
    return next(new ApiError(400, "Invalid category ID."));
  }

  next();
};

// Public Routes
router.get("/", categoryController.getAllCategories);

router.get(
  "/:id",
  checkCategoryId,
  categoryController.getCategoryById
);

// Admin Routes
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  validateMiddleware(validateCreateCategory),
  categoryController.createCategory
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  checkCategoryId,
  validateMiddleware(validateUpdateCategory),
  categoryController.updateCategory
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  checkCategoryId,
  categoryController.deleteCategory
);

export default router;