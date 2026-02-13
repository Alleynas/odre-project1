import express from "express";
import {
    createBanner,
    getBanners,
    getBannerById,
    updateBanner,
    deleteBanner,
} from "../controller/bannerController.js";
import { protect, adminProtected } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js"; // ✅ Changed

const router = express.Router();

// Admin-only routes
router.post(
    "/", 
    protect, 
    adminProtected, 
    uploadSingle('image'), // ✅ Changed from upload.single
    createBanner
);

router.get("/", getBanners);
router.get("/:id", getBannerById);

router.put(
    "/:id",
    protect,
    adminProtected,
    uploadSingle('image'), // ✅ Changed from upload.single
    updateBanner
);

router.delete("/:id", protect, adminProtected, deleteBanner);

export default router;