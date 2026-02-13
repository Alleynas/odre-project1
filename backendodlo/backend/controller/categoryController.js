import Category from "../models/categoryModel.js";
import AsyncHandler from "express-async-handler";
import ErrorResponse from "../utils/ErrorResponse.js";

// Create a new category
const createCategory = AsyncHandler(async (req, res, next) => {
    try {
        console.log('\n=== CREATE CATEGORY START ===');
        console.log('Request body:', req.body);
        console.log('Uploaded file details:', req.file);
        
        const { name } = req.body;
        
        // Local file path from req.file.path
        const image = req.file ? req.file.path : undefined;
        
        console.log('Image path:', image);

        if (!name) {
            return next(new ErrorResponse("Category name is required", 400));
        }

        // Check if category with same name exists
        const existingCategory = await Category.findOne({ 
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });
        
        if (existingCategory) {
            return next(new ErrorResponse("Category with this name already exists", 400));
        }

        const category = await Category.create({ 
            name: name.trim(), 
            image 
        });
        
        console.log('✅ Category created in database:', {
            id: category._id,
            name: category.name,
            image: category.image
        });
        console.log('=== CREATE CATEGORY END ===\n');

        res.status(201).json({
            success: true,
            message: "Category created successfully",
            category,
        });
    } catch (error) {
        console.error("❌ Error creating category:", error.message);
        return next(new ErrorResponse("Internal Server Error", 500));
    }
});

// Get all categories
const getCategories = AsyncHandler(async (req, res, next) => {
    console.log('📋 Fetching all categories...');
    
    const categories = await Category.find().sort({ createdAt: -1 });
    
    console.log(`✅ Found ${categories.length} categories`);
    
    res.status(200).json({
        success: true,
        count: categories.length,
        categories,
    });
});

// Get single category by ID
const getCategoryById = AsyncHandler(async (req, res, next) => {
    console.log('🔍 Fetching category ID:', req.params.id);
    
    const category = await Category.findById(req.params.id);

    if (!category) {
        console.log('❌ Category not found');
        return next(new ErrorResponse("Category not found", 404));
    }
    
    console.log('✅ Category found:', {
        name: category.name,
        image: category.image
    });

    res.status(200).json({ success: true, category });
});

// Update category
const updateCategory = AsyncHandler(async (req, res, next) => {
    console.log('\n=== UPDATE CATEGORY START ===');
    console.log('Category ID:', req.params.id);
    console.log('Update data:', req.body);
    console.log('New file:', req.file);
    
    const { name } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
        return next(new ErrorResponse("Category not found", 404));
    }

    // If a new image is uploaded, update it
    if (req.file) {
        console.log('Processing image update...');
        // Note: Old local files remain on disk (can be cleaned up manually if needed)
        category.image = req.file.path;
        console.log('📷 New image set:', category.image);
    }

    if (name) {
        category.name = name.trim();
    }

    await category.save();
    
    console.log('✅ Category updated:', {
        name: category.name,
        image: category.image
    });
    console.log('=== UPDATE CATEGORY END ===\n');

    res.status(200).json({
        success: true,
        message: "Category updated",
        category,
    });
});

// Delete category
const deleteCategory = AsyncHandler(async (req, res, next) => {
    console.log('🗑️ Deleting category ID:', req.params.id);
    
    const category = await Category.findById(req.params.id);
    if (!category) {
        return next(new ErrorResponse("Category not found", 404));
    }

    // Note: Local image files remain on disk (can be cleaned up manually if needed)
    await category.deleteOne();
    
    console.log('✅ Category deleted successfully:', category.name);

    res.status(200).json({ success: true, message: "Category deleted" });
});

export {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
};