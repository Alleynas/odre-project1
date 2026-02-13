import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const BestSellers = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        const response = await getProducts({ category: "Bags", sort: "rating", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load best sellers", "Please try again later");
      }
    };
    fetchBestSellers();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="Best Selling Bags"
      subtitle="Top-rated bags loved by our customers"
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default BestSellers;