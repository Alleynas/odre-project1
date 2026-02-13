import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const WatchSection = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchWatches = async () => {
      try {
        const response = await getProducts({ category: "Watches", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load watches", "Please try again later");
      }
    };
    fetchWatches();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="Premium Watches"
      subtitle="Stylish timepieces for every occasion"
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default WatchSection;