import Product from "../models/productModel.js";
import mongoose from "mongoose";

/**
 * Category-focused Recommendation System
 * Recommends products from the SAME type (category/subCategory) as items in cart.
 * - No cross-category/complementary logic
 * - userId is optional (can be \"guest\" or real user ID)
 */
export const getMultiRecommendations = async (req, res) => {
  try {
    const { userId } = req.params; // kept for route compatibility (can be "guest")
    const productIds = req.query.products?.split(",").filter((id) => id.trim()) || [];

    // ✅ If cart is empty, return popular/best-selling products
    if (productIds.length === 0) {
      console.log("📦 Empty cart - returning popular products");
      
      const popularProducts = await Product.find({
        inStock: true
      })
        .limit(12)
        .sort({ averageRating: -1, createdAt: -1 })
        .select("name images price description category subCategory _id originalPrice averageRating brand")
        .lean();

      return res.json({
        success: true,
        message: "Popular products recommended",
        results: popularProducts,
      });
    }

    // Validate product IDs
    const validProductIds = productIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    if (validProductIds.length === 0) {
      return res.json({
        success: false,
        message: "No valid product IDs provided",
        results: []
      });
    }

    // Fetch cart product details
    const cartProducts = await Product.find({
      _id: { $in: validProductIds },
      inStock: true
    })
      .select("name images price description category subCategory _id originalPrice averageRating brand")
      .lean();

    if (!cartProducts.length) {
      return res.json({
        success: false,
        message: "No valid products found in cart",
        results: []
      });
    }

    // Collect unique subCategories and categories from cart items
    const subCategories = new Set();
    const categories = new Set();

    for (const p of cartProducts) {
      if (p.subCategory) subCategories.add(p.subCategory);
      if (p.category) categories.add(p.category);
    }

    if (subCategories.size === 0 && categories.size === 0) {
      return res.json({
        success: false,
        message: "No category or subCategory information found for cart products",
        results: []
      });
    }

    const baseQuery = {
      inStock: true,
      _id: { $nin: validProductIds }, // exclude items already in cart
    };

    // Prefer exact same subCategory; if none, fall back to same category
    let typeFilter = {};
    if (subCategories.size > 0) {
      typeFilter = { subCategory: { $in: Array.from(subCategories) } };
    } else if (categories.size > 0) {
      typeFilter = { category: { $in: Array.from(categories) } };
    }

    const recommendedProducts = await Product.find({
      ...baseQuery,
      ...typeFilter,
    })
      .limit(12)
      .sort({ averageRating: -1, createdAt: -1 })
      .select("name images price description category subCategory _id originalPrice averageRating brand")
      .lean();

      return res.json({
        success: true,
        message: "Same-type recommendations generated",
        results: recommendedProducts,
      });
  } catch (error) {
    console.error("❌ Recommendation Error =>", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      results: [],
    });
  }
};
