import express from "express";
import { listReviews, upsertReview } from "../controllers/reviewController.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();
router.get("/:movieId", listReviews);
router.post("/:movieId", protectUser, upsertReview);
export default router;
