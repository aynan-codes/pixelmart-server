import { Router } from "express";
import paymentController from "./payment.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";

const router = Router();

// All payment routes require authenticated Buyer
router.use(authMiddleware, authorizeRoles("buyer"));

// Stripe Checkout
router.post(
  "/create-checkout-session",
  paymentController.createCheckoutSession
);

router.post(
  "/verify-checkout-session",
  paymentController.verifyCheckoutSession
);

// Saved Cards
router.post(
  "/setup-intent",
  paymentController.createSetupIntent
);

router.get(
  "/saved-cards",
  paymentController.getSavedCards
);

router.delete(
  "/saved-cards/:id",
  paymentController.deleteSavedCard
);

export default router;