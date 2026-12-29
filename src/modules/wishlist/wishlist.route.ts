import { Router, Request, Response, NextFunction } from "express";
import wishlistController from "./wishlist.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateAddToWishlist,
  validateWishlistProductId,
} from "./wishlist.validation";

const router = Router();

const checkProductId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!validateWishlistProductId(req.params.productId as string)) {
    next(new ApiError(400, "Invalid product ID."));
    return;
  }

  next();
};

// All Wishlist Routes require authentication
router.use(authMiddleware);

router.get("/", wishlistController.getWishlist);

router.post(
  "/",
  validateMiddleware(validateAddToWishlist),
  wishlistController.addToWishlist
);

router.delete(
  "/clear",
  wishlistController.clearWishlist
);

router.delete(
  "/:productId",
  checkProductId,
  wishlistController.removeFromWishlist
);

export default router;