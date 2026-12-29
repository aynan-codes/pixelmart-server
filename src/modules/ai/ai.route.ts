import { Router } from "express";
import aiController from "./ai.controller";
import authMiddleware from "../../middlewares/auth.middleware";

const router = Router();

// AI Assistant - All Authenticated Users
router.post(
  "/chat",
  authMiddleware,
  aiController.createAIResponse
);

export default router;