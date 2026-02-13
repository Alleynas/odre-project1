import express from "express";
import { uploadTryOn, processTryOn, getTryOnResult } from "../controller/tryonController.js";
import { uploadSingle } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload user image for try-on (local storage only)
router.post("/upload", uploadSingle("image"), uploadTryOn);

// Process try-on with uploaded image and garment
router.post("/process", processTryOn);

// Get try-on result image
router.get("/result/:name", getTryOnResult);

export default router;