import { Router } from "express";
import { getAIStatus, parseExpense, getMonthlySummary } from "../controllers/aiController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.use(requireAuth);
router.get("/status", getAIStatus);
router.use((req, res, next) => {
  // A second tab may have signed in as a different user since the key was entered.
  const account = req.get("X-Xpenzee-User");
  if (account && account !== req.user._id.toString()) {
    return res.status(409).json({ message: "Your account changed. Reload before using Gemini." });
  }
  const key = req.get("X-Gemini-API-Key")?.trim();
  if (!key || !/^[!-~]{1,512}$/.test(key) || key.includes(",")) {
    return res.status(400).json({ message: "Enter your own Gemini API key to use this feature." });
  }
  next();
});
router.post("/parse-expense", aiLimiter, parseExpense);
router.post("/monthly-summary", aiLimiter, getMonthlySummary);

export default router;
