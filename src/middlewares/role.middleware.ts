import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError";

type UserRole = "admin" | "seller" | "buyer";

const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      return next(new ApiError(401, "Please login first."));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to access this resource.")
      );
    }

    next();
  };
};

export default authorizeRoles;