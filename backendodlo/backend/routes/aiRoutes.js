import { Router } from "express";
import { getAIRecommendations } from "../controller/aiController.js";

const router = Router();

// AI Recommendation route
router.post("/recommend", getAIRecommendations);

export default router;

