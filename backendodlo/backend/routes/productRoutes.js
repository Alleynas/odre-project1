import { Router } from "express";
import Product from "../models/productModel.js"; // 🆕 ADD THIS IMPORT
import ErrorResponse from "../utils/ErrorResponse.js"; // 🆕 ADD THIS TOO
import {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    createProductReview,
} from "../controller/productController.js";
import { adminProtected } from "../middleware/authMiddleware.js";
import { uploadMultiple } from "../middleware/uploadMiddleware.js";

const router = Router();

// Public routes
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin-only routes
router.post(
    "/admin/create-product",
    adminProtected,
    uploadMultiple('images', 10),
    createProduct
);

router.put(
    "/admin/:id",
    adminProtected,
    uploadMultiple('images', 10),
    updateProduct
);

// 🆕 360° IMAGE UPLOAD ENDPOINT
router.post(
    "/admin/:id/upload-360",
    adminProtected,
    uploadMultiple('images360', 36),
    async (req, res, next) => {
        try {
            const product = await Product.findById(req.params.id);
            
            if (!product) {
                return next(new ErrorResponse("Product not found", 404));
            }

            const images360 = req.files ? req.files.map((file) => ({
                url: file.path,
                public_id: file.filename
            })) : [];

            product.images360 = images360;
            await product.save();

            console.log(`✅ Uploaded ${images360.length} 360° images for ${product.name}`);

            res.status(200).json({
                success: true,
                message: "360° images uploaded successfully",
                images360
            });
        } catch (error) {
            console.error('❌ 360 upload error:', error);
            return next(new ErrorResponse("Failed to upload 360° images", 500));
        }
    }
);

router.delete("/admin/:id", adminProtected, deleteProduct);

router.post("/admin/:id/reviews", adminProtected, createProductReview);

export default router;