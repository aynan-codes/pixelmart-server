import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import authService from "./auth.service";

// Register
const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Account registered successfully.",
    data: result,
  });
});

// Login
const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful.",
    data: result,
  });
});

// Google Login
const googleLogin = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.googleLogin(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Google login successful.",
    data: result,
  });
});

const authController = {
  register,
  login,
  googleLogin,
};

export default authController;