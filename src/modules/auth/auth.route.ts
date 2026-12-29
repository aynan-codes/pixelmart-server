import { Router } from "express";
import authController from "./auth.controller";
import validateMiddleware from "../../middlewares/validate.middleware";
import {
  validateRegister,
  validateLogin,
  validateGoogleLogin,
} from "./auth.validation";

const router = Router();

// Register
router.post(
  "/register",
  validateMiddleware(validateRegister),
  authController.register
);

// Login
router.post(
  "/login",
  validateMiddleware(validateLogin),
  authController.login
);

// Google Login
router.post(
  "/google",
  validateMiddleware(validateGoogleLogin),
  authController.googleLogin
);

export default router;