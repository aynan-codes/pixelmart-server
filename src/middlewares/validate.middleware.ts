import { Request, Response, NextFunction } from "express";
import ApiError from "../utils/ApiError";

type ValidationFunction = (data: unknown) => boolean;

const validateMiddleware = (validator: ValidationFunction) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      const isValid = validator(req.body);

      if (!isValid) {
        throw new ApiError(400, "Invalid request data.");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validateMiddleware;