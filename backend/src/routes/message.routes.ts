import { Router } from "express";
import { MessageController } from "../controllers/message.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

/**
 * GET /messages/:spaceId?limit=100&skip=0
 * Fetch paginated messages from a space
 */
router.get("/:spaceId", isAuthenticated, MessageController.getMessages);

export default router;
