import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError";
import { verifyAccessToken } from "../utils/jwt";

const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      throw new ApiError(
        401,
        "Authentication required. Please login."
      );
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      throw new ApiError(401, "Access token is missing.");
    }

    const decoded = verifyAccessToken(token);

    req.user = decoded;

    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(401, "Invalid or expired access token.")
    );
  }
};

export default authMiddleware;