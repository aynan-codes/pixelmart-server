import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import wishlistService from "./wishlist.service";

const getWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await wishlistService.getWishlist(req.user!.userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Wishlist retrieved successfully.",
    data: result,
  });
});

const addToWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await wishlistService.addToWishlist(
    req.user!.userId,
    req.body.productId
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Product added to wishlist successfully.",
    data: result,
  });
});

const removeFromWishlist = catchAsync(
  async (req: Request, res: Response) => {
    const result = await wishlistService.removeFromWishlist(
      req.user!.userId,
      req.params.productId as string
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Product removed from wishlist successfully.",
      data: result,
    });
  }
);

const clearWishlist = catchAsync(async (req: Request, res: Response) => {
  const result = await wishlistService.clearWishlist(req.user!.userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Wishlist cleared successfully.",
    data: result,
  });
});

const wishlistController = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};

export default wishlistController;