import { Request, Response, NextFunction } from "express";
import downloadService from "./download.service";
import {
  validateCreateDownload,
  validateDownloadQuery,
} from "./download.validation";

const createDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const payload = validateCreateDownload(req.body);

    const result = await downloadService.createDownload(
      req.user!.userId,
      payload
    );

    res.status(200).json({
      success: true,
      message: "Download link generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyDownloads = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = validateDownloadQuery(
      req.query as Record<string, unknown>
    );

    const result = await downloadService.getMyDownloads(
      req.user!.userId,
      query
    );

    res.status(200).json({
      success: true,
      message: "Download history retrieved successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const downloadController = {
  createDownload,
  getMyDownloads,
};

export default downloadController;