import express from "express";
import { createPlan, finalizePlan, getPlan, joinPlan, votePlan } from "../controllers/socialController.js";
import { protectUser } from "../middleware/auth.js";

const router = express.Router();
router.get("/:code", getPlan);
router.post("/", protectUser, createPlan);
router.post("/:code/join", protectUser, joinPlan);
router.post("/:code/vote", protectUser, votePlan);
router.post("/:code/finalize", protectUser, finalizePlan);
export default router;
