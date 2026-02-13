import Banner from "../models/bannerModel.js";
import AsyncHandler from "express-async-handler";
import ErrorResponse from "../utils/ErrorResponse.js";

// Create a new banner
const createBanner = AsyncHandler(async (req, res, next) => {
    try {
        const { subtitle, description, backgroundColor, status } = req.body;
        
        // Local file path
        const image = req.file ? req.file.path : undefined;
        
        // Use filename as title if not provided
        const title = req.body.title || (req.file ? req.file.originalname.split('.').slice(0, -1).join('.') : "Untitled");

        if (!image) {
            return next(new ErrorResponse("Image is required", 400));
        }

        const banner = await Banner.create({
            title,
            subtitle,
            description,
            backgroundColor,
            status,
            image, // Local file path
        });

        res.status(201).json({
            success: true,
            message: "Banner created successfully",
            banner,
        });
    } catch (error) {
        console.error("Error creating banner:", error.message);
        return next(new ErrorResponse("Internal Server Error", 500));
    }
});

// Get all banners
const getBanners = AsyncHandler(async (req, res, next) => {
    try {
        const banners = await Banner.find().sort({ createdAt: 1 });
        res.status(200).json({
            success: true,
            count: banners.length,
            banners,
        });
    } catch (error) {
        console.error("Error fetching banners:", error.message);
        return next(new ErrorResponse("Internal Server Error", 500));
    }
});

// Get single banner by ID
const getBannerById = AsyncHandler(async (req, res, next) => {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
        return next(new ErrorResponse("Banner not found", 404));
    }

    res.status(200).json({ success: true, banner });
});

// Update banner
const updateBanner = AsyncHandler(async (req, res, next) => {
    const { title, subtitle, description, backgroundColor, status } = req.body;

    const banner = await Banner.findById(req.params.id);

    if (!banner) {
        return next(new ErrorResponse("Banner not found", 404));
    }

    // Update image if new one uploaded
    if (req.file) {
        // Note: Old local files remain on disk (can be cleaned up manually if needed)
        banner.image = req.file.path; // New local file path
    }

    if (title) banner.title = title;
    banner.subtitle = subtitle || banner.subtitle;
    banner.description = description || banner.description;
    banner.backgroundColor = backgroundColor || banner.backgroundColor;
    banner.status = status || banner.status;

    await banner.save();

    res.status(200).json({ success: true, message: "Banner updated", banner });
});

// Delete banner
const deleteBanner = AsyncHandler(async (req, res, next) => {
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
        return next(new ErrorResponse("Banner not found", 404));
    }

    // Note: Local image files remain on disk (can be cleaned up manually if needed)
    await banner.deleteOne();

    res.status(200).json({ success: true, message: "Banner deleted" });
});

export { createBanner, getBanners, getBannerById, updateBanner, deleteBanner };