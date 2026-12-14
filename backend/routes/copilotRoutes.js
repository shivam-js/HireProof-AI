import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { chatWithCopilot } from "../controllers/copilotController.js";

const router = express.Router();

router.use(protect);
router.post("/chat", chatWithCopilot);

export default router;
