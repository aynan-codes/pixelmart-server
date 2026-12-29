import { Request, Response } from "express";
import aiService from "./ai.service";
import { validateAIRequest } from "./ai.validation";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";

const createAIResponse = catchAsync(
  async (req: Request, res: Response) => {
    const payload = validateAIRequest(req.body);

    const result = await aiService.createAIResponse(
      req.user!.userId,
      payload
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "AI response generated successfully.",
      data: result,
    });
  }
);

const aiController = {
  createAIResponse,
};

export default aiController;