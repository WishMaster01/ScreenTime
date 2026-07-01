import express from "express";
import { recommendations, trackInteraction } from "../controllers/recommendationController.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();
router.get("/recommendations", recommendations);
router.post("/interactions", trackInteraction);
export default router;
