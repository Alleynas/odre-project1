// backend/controller/productController.js - Local storage only (no Cloudinary)
import AsyncHandler from "express-async-handler";
import Product from "../models/productModel.js";
import ErrorResponse from "../utils/ErrorResponse.js";

// 🆕 CHAPTER 2: Country-based product filtering
export const getProducts = AsyncHandler(async (req, res, next) => {
    try {
        const {
            keyword,
            category,
            brand,
            minPrice,
            maxPrice,
            sort,
            country // 🆕 Country code: 'PK' or 'SA'
        } = req.query;

        let query = {};

        // 🆕 CRITICAL: Filter products by country visibility
// Line 24-27 ko replace karo
if (country) {
    // ✅ CORRECT ARRAY MATCH
    query.$or = [
        { visibleIn: { $in: [country] } },
        { visibleIn: { $exists: false } },
        { visibleIn: { $size: 0 } }
    ];
    console.log(`🔍 Filtering for country: ${country}`);
}

        if (keyword) {
            query.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ];
        }
        if (category) query.category = category;
        if (brand) query.brand = brand;
        
        // Price filtering - use country-specific price if available
        if (minPrice || maxPrice) {
            if (country && (country === 'PK' || country === 'SA')) {
                // Filter by country-specific pricing
                const priceField = `pricing.${country}.price`;
                query[priceField] = {};
                if (minPrice) query[priceField].$gte = Number(minPrice);
                if (maxPrice) query[priceField].$lte = Number(maxPrice);
            } else {
                // Fallback to old price field
                query.price = {};
                if (minPrice) query.price.$gte = Number(minPrice);
                if (maxPrice) query.price.$lte = Number(maxPrice);
            }
        }

        let sortOption = { createdAt: -1 };
        if (sort) {
            if (sort === "priceAsc") sortOption = { price: 1 };
            else if (sort === "priceDesc") sortOption = { price: -1 };
            else if (sort === "rating") sortOption = { averageRating: -1 };
        }

        const products = await Product.find(query).sort(sortOption);
        const total = await Product.countDocuments(query);

        console.log(`✅ Found ${total} products for country: ${country || 'all'}`);

        res.json({
            success: true,
            products,
            totalProducts: total,
            country: country || 'all'
        });
    } catch (error) {
        console.log("Error in Get Products:", error.message);
        return next(new ErrorResponse("Internal Server Error!", 500));
    }
});

export const getProductById = AsyncHandler(async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return next(new ErrorResponse("Product not found", 404));
        }
        
        // ✅ EXPLICIT FIELD INCLUSION
        const productResponse = {
            ...product.toObject(),
            tryOnEnabled: product.tryOnEnabled || false  // Default false if missing
        };
        
        console.log(`📦 Product ${product.name} | Try On: ${productResponse.tryOnEnabled}`);
        
        res.status(200).json({ 
            success: true, 
            product: productResponse 
        });
    } catch (error) {
        return next(new ErrorResponse("Internal Server Error!", 500));
    }
});

export const createProduct = AsyncHandler(async (req, res, next) => {
    try {
        const { 
            name, brand, nameArabic, descriptionArabic, visibleIn, pricing,
            vendorCost, discount, category, subCategory, thirdLevelCategory, 
            description, price, originalPrice, stockQuantity, sku, weight, 
            dimensions, tags, inStock, tryOnEnabled,
            images360 // 🆕 NEW FIELD
        } = req.body;

        // ✅ CRITICAL DEBUG LOGS
        console.log('🔍 RAW req.body.tryOnEnabled:', req.body.tryOnEnabled);
        console.log('🔍 RAW req.body.images360:', req.body.images360);
        console.log('🔍 Type:', typeof req.body.tryOnEnabled);
        
        // Images
        const images = req.files ? req.files.map((file) => file.path) : [];

        // 🆕 Parse images360 if it comes as JSON string
        let parsed360Images = [];
        if (images360) {
            try {
                parsed360Images = typeof images360 === 'string' 
                    ? JSON.parse(images360) 
                    : Array.isArray(images360) 
                    ? images360 
                    : [];
                console.log(`✅ Parsed ${parsed360Images.length} 360° images`);
            } catch (e) {
                console.error('❌ Failed to parse images360:', e);
                parsed360Images = [];
            }
        }

        if (!name || !brand || !category || !description || images.length === 0) {
            // Note: Local files are cleaned up automatically by multer
            return next(new ErrorResponse("Please provide all required fields", 400));
        }

        // Parse JSON strings
        let parsedPricing = pricing;
        let parsedVisibleIn = visibleIn;

        if (typeof pricing === 'string') {
            try { parsedPricing = JSON.parse(pricing); } catch (e) { parsedPricing = {}; }
        }
        if (typeof visibleIn === 'string') {
            try { parsedVisibleIn = JSON.parse(visibleIn); } catch (e) { parsedVisibleIn = ['PK', 'SA']; }
        }

        // ✅ CORRECT BOOLEAN CONVERSION
        let tryOnEnabledBool = false;
        if (tryOnEnabled === 'true' || tryOnEnabled === true) {
            tryOnEnabledBool = true;
        }
        
        console.log('✅ Final tryOnEnabled boolean:', tryOnEnabledBool);

        const productData = { 
            name, brand, nameArabic, description, descriptionArabic,
            visibleIn: parsedVisibleIn && parsedVisibleIn.length > 0 ? parsedVisibleIn : ['PK', 'SA'],
            price: Number(price) || 0,
            originalPrice: Number(originalPrice) || 0,
            pricing: parsedPricing || {},
            vendorCost: Number(vendorCost) || 0,
            discount, category, subCategory, thirdLevelCategory, 
            stockQuantity: Number(stockQuantity) || 0, 
            sku, weight: Number(weight) || 0, 
            dimensions, 
            tags: tags ? tags.split(",").map(t => t.trim()) : [], 
            images,
            images360: parsed360Images, // 🆕 ADD 360° IMAGES
            inStock: Number(stockQuantity) > 0,
            tryOnEnabled: tryOnEnabledBool
        };

        const product = await Product.create(productData);
        
        console.log(`✅ Product created: ${name} | Try On: ${product.tryOnEnabled} | 360° Images: ${product.images360?.length || 0}`);

        res.status(201).json({ 
            success: true, 
            message: "Product created successfully", 
            product 
        });
    } catch (error) {
        console.error("Product creation error:", error);
        return next(new ErrorResponse("Internal Server Error!", 500));
    }
});

export const updateProduct = AsyncHandler(async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return next(new ErrorResponse("Product not found", 404));
        }

        const { 
            name, brand, nameArabic, descriptionArabic, visibleIn, pricing,
            vendorCost, discount, category, subCategory, thirdLevelCategory,
            description, price, originalPrice, stockQuantity, sku, weight,
            dimensions, tags, inStock, tryOnEnabled,
            images360 // 🆕 NEW FIELD
        } = req.body;

        console.log('🔍 Update request - tryOnEnabled:', tryOnEnabled);
        console.log('🔍 Update request - images360:', images360);

        // Parse JSON if needed
        let parsedPricing = pricing;
        let parsedVisibleIn = visibleIn;

        if (typeof pricing === 'string') {
            try { parsedPricing = JSON.parse(pricing); } catch (e) {}
        }
        if (typeof visibleIn === 'string') {
            try { parsedVisibleIn = JSON.parse(visibleIn); } catch (e) {}
        }

        // 🆕 Parse 360° images
        let parsed360Images = product.images360 || []; // Keep existing by default
        if (images360 !== undefined) {
            try {
                parsed360Images = typeof images360 === 'string' 
                    ? JSON.parse(images360) 
                    : Array.isArray(images360) 
                    ? images360 
                    : [];
                console.log(`✅ Updating 360° images: ${parsed360Images.length} images`);
            } catch (e) {
                console.error('❌ Failed to parse images360:', e);
            }
        }

        // Update regular images
        if (req.files && req.files.length > 0) {
            // Note: Old local files remain on disk (can be cleaned up manually if needed)
            product.images = req.files.map(file => file.path);
        }

        // Update fields
        product.name = name || product.name;
        product.brand = brand || product.brand;
        product.nameArabic = nameArabic || product.nameArabic;
        product.description = description || product.description;
        product.descriptionArabic = descriptionArabic || product.descriptionArabic;
        product.visibleIn = parsedVisibleIn || product.visibleIn;
        product.pricing = parsedPricing || product.pricing;
        product.vendorCost = vendorCost !== undefined ? Number(vendorCost) : product.vendorCost;
        product.category = category || product.category;
        product.subCategory = subCategory || product.subCategory;
        product.thirdLevelCategory = thirdLevelCategory || product.thirdLevelCategory;
        product.price = price !== undefined ? Number(price) : product.price;
        product.originalPrice = originalPrice !== undefined ? Number(originalPrice) : product.originalPrice;
        product.stockQuantity = stockQuantity !== undefined ? Number(stockQuantity) : product.stockQuantity;
        product.sku = sku || product.sku;
        product.weight = weight !== undefined ? Number(weight) : product.weight;
        product.dimensions = dimensions || product.dimensions;
        product.tags = tags ? (typeof tags === 'string' ? tags.split(",").map(t => t.trim()) : tags) : product.tags;
        product.inStock = inStock !== undefined ? inStock : (product.stockQuantity > 0);

        // ✅ UPDATE TRY ON ENABLED
        if (tryOnEnabled !== undefined) {
            product.tryOnEnabled = tryOnEnabled === true || tryOnEnabled === 'true';
        }

        // 🆕 UPDATE 360° IMAGES
        if (images360 !== undefined) {
            product.images360 = parsed360Images;
        }

        const updatedProduct = await product.save();

        console.log(`✅ Product updated: ${updatedProduct.name} | Try On: ${updatedProduct.tryOnEnabled} | 360° Images: ${updatedProduct.images360?.length || 0}`);

        res.status(200).json({ 
            success: true, 
            message: "Product updated successfully!", 
            product: updatedProduct 
        });
    } catch (error) {
        console.error("Product update error:", error);
        return next(new ErrorResponse("Internal Server Error!", 500));
    }
});

export const deleteProduct = AsyncHandler(async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return next(new ErrorResponse("Product not found", 404));
        }
        
        // Note: Local image files remain on disk (can be cleaned up manually if needed)
        await product.deleteOne();
        res.json({ success: true, message: "Product removed successfully" });
    } catch (error) {
        return next(new ErrorResponse("Internal Server Error!", 500));
    }
});

export const createProductReview = AsyncHandler(async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const product = await Product.findById(req.params.id);
        if (!product) {
            return next(new ErrorResponse("Product not found", 404));
        }
        const review = {
            name: req.user.name,
            rating: Number(rating),
            comment,
            user: req.user._id,
        };
        product.reviews.push(review);
        const totalRating = product.reviews.reduce((acc, item) => item.rating + acc, 0);
        product.averageRating = totalRating / product.reviews.length;
        await product.save();
        res.status(201).json({ message: "Review added successfully" });
    } catch (error) {
        console.error("Error creating product review:", error);
        return next(new ErrorResponse("Could not add review", 500));
    }
});