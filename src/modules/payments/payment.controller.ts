import type { Request, Response, NextFunction } from "express";
import paymentService from "./payment.service";
import { validateCreatePayment } from "./payment.validation";

const createCheckoutSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const payload = validateCreatePayment(req.body);

    const result = await paymentService.createCheckoutSession(
      req.user!.userId,
      payload
    );

    res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const verifyCheckoutSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId || typeof sessionId !== "string") {
      res.status(400).json({
        success: false,
        message: "A valid Stripe session ID is required",
      });
      return;
    }

    const result = await paymentService.verifyCheckoutSession(
      req.user!.userId,
      sessionId
    );

    res.status(200).json({
      success: true,
      message: "Payment verification completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createSetupIntent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await paymentService.createSetupIntent(
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      message: "Setup intent created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSavedCards = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await paymentService.getSavedCards(
      req.user!.userId
    );

    res.status(200).json({
      success: true,
      message: "Saved cards retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSavedCard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await paymentService.deleteSavedCard(
      req.user!.userId,
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: "Saved card deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await paymentService.getAllPayments(req.query);

    res.status(200).json({
      success: true,
      message: "Payments retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const handleStripeWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const signatureHeader = req.headers["stripe-signature"];

    const signature = Array.isArray(signatureHeader)
      ? signatureHeader[0]
      : signatureHeader;

    if (!signature) {
      res.status(400).json({
        success: false,
        message: "Stripe signature is missing",
      });
      return;
    }

    const event = paymentService.verifyStripeWebhook(
      req.body as Buffer,
      signature
    );

    await paymentService.handleWebhookEvent(event);

    res.status(200).json({
      success: true,
      received: true,
    });
  } catch (error) {
    next(error);
  }
};

const paymentController = {
  createCheckoutSession,
  verifyCheckoutSession,
  createSetupIntent,
  getSavedCards,
  deleteSavedCard,
  getAllPayments,
  handleStripeWebhook,
};

export default paymentController;