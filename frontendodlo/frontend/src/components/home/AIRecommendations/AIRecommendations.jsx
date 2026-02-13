import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import ProductSection from "../../common/ProductSection";
import axios from "axios";

const AIRecommendations = () => {
  const [products, setProducts] = useState([]);
  const { userInfo } = useSelector((state) => state.orebiReducer);
  const { products: cartProducts } = useSelector((state) => state.orebiReducer);

  // 🧠 AI Recommendations — MULTI-PRODUCT & MULTI-CATEGORY
  // Shows recommendations based on cart items, or popular products if cart is empty
  useEffect(() => {
    const fetchRecommendations = async () => {
      setProducts([]);

      // userId is optional - use it if available, otherwise use "guest" or omit it
      const userId = userInfo?.id || "guest";

      // Build query - if cart has items, include product IDs; otherwise get general recommendations
      let queryUrl = `http://localhost:8080/api/recommendations/${userId}`;
      
      if (cartProducts && cartProducts.length > 0) {
        // Get all product IDs from cart
        const productIds = cartProducts.map(p => p._id).join(",");
        queryUrl += `?products=${productIds}`;
      } else {
        // Empty cart - API will return popular products
        queryUrl += `?products=`;
      }

      try {
        const res = await axios.get(queryUrl, { withCredentials: true });

        if (res.data.success && res.data.results) {
          setProducts(res.data.results);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.log("Recommendation Error:", error);
        setProducts([]);
      }
    };

    fetchRecommendations();
  }, [cartProducts, userInfo]);

  // Don't render if no recommendations found
  if (products.length === 0) {
    return null;
  }

  return (
    <ProductSection
      title=" Recommended For You"
      subtitle={cartProducts && cartProducts.length > 0 
        ? "Based on items in your cart" 
        : "Popular products you might like"}
      products={products}
      className="mt-8 lg:mt-12"
    />
  );
};

export default AIRecommendations;
