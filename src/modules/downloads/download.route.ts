import { Router } from "express";
import downloadController from "./download.controller";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/role.middleware";

const router = Router();

// All routes require Buyer authentication
router.use(authMiddleware, authorizeRoles("buyer"));

// Generate product download link
router.post(
  "/",
  downloadController.createDownload
);

// Get my download history
router.get(
  "/history",
  downloadController.getMyDownloads
);

export default router;