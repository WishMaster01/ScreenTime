import express from "express";
import { movieAssistant, reviewSummary } from "../controllers/aiController.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = express.Router();
router.post("/movie-assistant", rateLimit({ max: 12 }), movieAssistant);
router.post("/review-summary", rateLimit({ max: 20 }), reviewSummary);
export default router;
