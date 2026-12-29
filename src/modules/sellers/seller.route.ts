import { Router, Request, Response, NextFunction } from "express";
import sellerController from "./seller.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateCreateSeller,
  validateUpdateSeller,
} from "./seller.validation";

const router = Router();

const checkSellerId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const id = req.params.id as string;

  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    next(new ApiError(400, "Invalid seller ID."));
    return;
  }

  next();
};

// Public Routes
router.get("/", sellerController.getAllSellers);

// Seller: Own profile (before /:id)
router.get(
  "/me",
  authMiddleware,
  authorizeRoles("seller"),
  sellerController.getMySellerProfile
);

// Public: Seller details
router.get("/:id", checkSellerId, sellerController.getSellerById);

// Authenticated Routes
router.use(authMiddleware);

// Buyer: Apply to become a seller
router.post(
  "/apply",
  authorizeRoles("buyer"),
  validateMiddleware(validateCreateSeller),
  sellerController.createSellerApplication
);

// Seller: Update own profile
router.patch(
  "/me",
  authorizeRoles("seller"),
  validateMiddleware(validateUpdateSeller),
  sellerController.updateMySellerProfile
);

// Admin: Approve seller
router.patch(
  "/:id/approve",
  authorizeRoles("admin"),
  checkSellerId,
  sellerController.approveSeller
);

// Admin: Update seller status
router.patch(
  "/:id/status",
  authorizeRoles("admin"),
  checkSellerId,
  sellerController.updateSellerStatus
);

export default router;