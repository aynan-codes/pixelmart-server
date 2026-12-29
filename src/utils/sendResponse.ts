import { Response } from "express";
import { ApiResponse } from "../types/common";

interface SendResponseOptions<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}

const sendResponse = <T>(
  res: Response,
  options: SendResponseOptions<T>
): Response<ApiResponse<T>> => {
  const response: ApiResponse<T> = {
    success: options.success,
    message: options.message,
    data: options.data,
  };

  return res.status(options.statusCode).json(response);
};

export default sendResponse;