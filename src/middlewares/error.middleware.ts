import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError";
import { env } from "../config/env";

const errorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode =
    error instanceof ApiError ? error.statusCode : 500;

  const message =
    error.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === "development" && {
      stack: error.stack,
    }),
  });
};

export default errorMiddleware;