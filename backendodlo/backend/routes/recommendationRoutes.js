import express from "express";
import { getMultiRecommendations } from "../controller/recommendationController.js";

const router = express.Router();

// 🧠 Multi-product recommendations - matches frontend calls
// Authentication is OPTIONAL - works with just product IDs from cart
// Route with userId parameter (userId can be "guest" or actual user ID)
router.get("/:userId", getMultiRecommendations);

export default router;
