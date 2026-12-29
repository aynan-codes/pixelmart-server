import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import sellerService from "./seller.service";

const createSellerApplication = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.createSellerApplication(
      req.user!.userId,
      req.body
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Seller application submitted successfully.",
      data: result,
    });
  }
);

const getAllSellers = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.getAllSellers({
      search: req.query.search as string | undefined,
      isApproved:
        req.query.isApproved !== undefined
          ? req.query.isApproved === "true"
          : undefined,
      isActive:
        req.query.isActive !== undefined
          ? req.query.isActive === "true"
          : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
    });

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Sellers retrieved successfully.",
      data: result,
    });
  }
);

const getMySellerProfile = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.getMySellerProfile(
      req.user!.userId
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller profile retrieved successfully.",
      data: result,
    });
  }
);

const getSellerById = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.getSellerById(
      req.params.id as string
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller retrieved successfully.",
      data: result,
    });
  }
);

const updateMySellerProfile = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.updateMySellerProfile(
      req.user!.userId,
      req.body
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller profile updated successfully.",
      data: result,
    });
  }
);

const approveSeller = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.approveSeller(
      req.params.id as string
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller approved successfully.",
      data: result,
    });
  }
);

const updateSellerStatus = catchAsync(
  async (req: Request, res: Response) => {
    const result = await sellerService.updateSellerStatus(
      req.params.id as string,
      req.body.isActive
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller status updated successfully.",
      data: result,
    });
  }
);

const sellerController = {
  createSellerApplication,
  getAllSellers,
  getMySellerProfile,
  getSellerById,
  updateMySellerProfile,
  approveSeller,
  updateSellerStatus,
};

export default sellerController;