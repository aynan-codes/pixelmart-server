import { Router, Request, Response, NextFunction } from "express";
import productController from "./product.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateCreateProduct,
  validateUpdateProduct,
  validateProductId,
} from "./product.validation";

const router = Router();

const checkProductId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!validateProductId(req.params.id as string)) {
    next(new ApiError(400, "Invalid product ID."));
    return;
  }

  next();
};

// Public Routes
router.get("/", productController.getAllProducts);

// Seller & Admin Routes
router.get(
  "/my-products",
  authMiddleware,
  authorizeRoles("seller", "admin"),
  productController.getMyProducts
);

// Admin: Get All Products (All Statuses)
router.get(
  "/admin/all",
  authMiddleware,
  authorizeRoles("admin"),
  productController.getAllAdminProducts
);

// Protected Product Details - Login Required
router.get(
  "/:id",
  authMiddleware,
  checkProductId,
  productController.getProductById
);

// Create Product
router.post(
  "/",
  authMiddleware,
  authorizeRoles("seller", "admin"),
  validateMiddleware(validateCreateProduct),
  productController.createProduct
);

// Update Product
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("seller", "admin"),
  checkProductId,
  validateMiddleware(validateUpdateProduct),
  productController.updateProduct
);

// Delete Product
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("seller", "admin"),
  checkProductId,
  productController.deleteProduct
);

export default router;