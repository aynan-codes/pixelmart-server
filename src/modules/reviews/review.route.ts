import { Router, Request, Response, NextFunction } from "express";
import reviewController from "./review.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";
import validateMiddleware from "../../middlewares/validate.middleware";
import ApiError from "../../utils/ApiError";
import {
  validateCreateReview,
  validateUpdateReview,
  validateReviewId,
} from "./review.validation";

const router = Router();

const checkReviewId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!validateReviewId(req.params.id as string)) {
    next(new ApiError(400, "Invalid review ID."));
    return;
  }

  next();
};

// Public Routes
router.get("/", reviewController.getAllReviews);

// Authenticated Routes
router.use(authMiddleware);

router.get(
  "/seller/my-reviews",
  authorizeRoles("seller"),
  reviewController.getSellerReviews
);
// Admin Routes
router.get(
  "/admin/all",
  authorizeRoles("admin"),
  reviewController.getAllAdminReviews
);

router.patch(
  "/:id/approve",
  authorizeRoles("admin"),
  checkReviewId,
  reviewController.approveReview
);

// User Routes
router.post(
  "/",
  validateMiddleware(validateCreateReview),
  reviewController.createReview
);

router.get("/my-reviews", reviewController.getMyReviews);

router.patch(
  "/:id",
  checkReviewId,
  validateMiddleware(validateUpdateReview),
  reviewController.updateReview
);

router.delete(
  "/:id",
  checkReviewId,
  reviewController.deleteReview
);

export default router;
