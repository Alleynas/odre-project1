import { Router } from "express";
import { adminProtected, protect } from "../middleware/authMiddleware.js";
import {
    createOrder,
    deleteOrder,
    getOrder,
    getOrders,
    updateOrderStatus,
    getUserOrders, // ✅ NEW: Import this
} from "../controller/orderController.js";

const router = Router();

// Admin routes
router.get("/", adminProtected, getOrders);
router.put("/:id/status", protect, adminProtected, updateOrderStatus);
router.delete("/:id", protect, adminProtected, deleteOrder);

// ✅ NEW: User's own orders route (MUST be before /:id)
router.get("/my-orders", protect, getUserOrders);

// Single order route (keep this AFTER /my-orders)
router.get("/:id", protect, getOrder);

// Create order
router.post("/create-order", protect, createOrder);

export default router;