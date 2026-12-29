import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import reviewService from "./review.service";

const createReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.createReview(
    req.user!.userId,
    req.body
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Review submitted successfully. Waiting for approval.",
    data: result,
  });
});

const getAllReviews = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.getAllReviews({
    product: req.query.product as string | undefined,
    user: req.query.user as string | undefined,
    rating:
      req.query.rating !== undefined
        ? Number(req.query.rating)
        : undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Reviews retrieved successfully.",
    data: result,
  });
});

// Get all reviews for Admin
const getAllAdminReviews = catchAsync(
  async (req: Request, res: Response) => {
    const result = await reviewService.getAllAdminReviews({
      product: req.query.product as string | undefined,
      user: req.query.user as string | undefined,
      rating:
        req.query.rating !== undefined
          ? Number(req.query.rating)
          : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "All admin reviews retrieved successfully.",
      data: result,
    });
  }
);

const getMyReviews = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.getMyReviews(req.user!.userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Your reviews retrieved successfully.",
    data: result,
  });
});


// Get reviews for the logged-in seller
const getSellerReviews = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.getSellerReviews(
    req.user!.userId,
    {
      rating:
        req.query.rating !== undefined
          ? Number(req.query.rating)
          : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    }
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Seller reviews retrieved successfully.",
    data: result,
  });
});
const updateReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.updateReview(
    req.params.id as string,
    req.user!.userId,
    req.body,
    req.user!.role === "admin"
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Review updated successfully.",
    data: result,
  });
});

const deleteReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.deleteReview(
    req.params.id as string,
    req.user!.userId,
    req.user!.role === "admin"
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Review deleted successfully.",
    data: result,
  });
});

const approveReview = catchAsync(async (req: Request, res: Response) => {
  const result = await reviewService.approveReview(
    req.params.id as string
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Review approved successfully.",
    data: result,
  });
});

const reviewController = {
  createReview,
  getAllReviews,
  getAllAdminReviews,
  getMyReviews,
  getSellerReviews,
  updateReview,
  deleteReview,
  approveReview,
};

export default reviewController;
