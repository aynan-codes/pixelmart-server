import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import dashboardService from "./dashboard.service";

// Admin Dashboard
const getDashboardStats = catchAsync(
  async (req: Request, res: Response) => {
    const result = await dashboardService.getDashboardStats();

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Dashboard statistics retrieved successfully.",
      data: result,
    });
  },
);

// Seller Dashboard
const getSellerDashboardStats = catchAsync(
  async (req: Request, res: Response) => {
    const result = await dashboardService.getSellerDashboardStats(
      req.user!.userId,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller dashboard statistics retrieved successfully.",
      data: result,
    });
  },
);

// Seller Earnings
const getSellerEarnings = catchAsync(
  async (req: Request, res: Response) => {
    const period = String(req.query.period || "This Month");

    const allowedPeriods = [
      "This Month",
      "Last Month",
      "Last 3 Months",
      "This Year",
      "All Time",
    ];

    if (!allowedPeriods.includes(period)) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid earnings period.",
        data: null,
      });
    }

    const result = await dashboardService.getSellerEarnings(
      req.user!.userId,
      period,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Seller earnings retrieved successfully.",
      data: result,
    });
  },
);

const dashboardController = {
  getDashboardStats,
  getSellerDashboardStats,
  getSellerEarnings,
};

export default dashboardController;