import { Router } from "express";
import { getAIStatus, parseExpense, getMonthlySummary } from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.use(requireAuth);
router.get("/status", getAIStatus);
router.post("/parse-expense", aiLimiter, parseExpense);
router.post("/monthly-summary", aiLimiter, getMonthlySummary);

export default router;
