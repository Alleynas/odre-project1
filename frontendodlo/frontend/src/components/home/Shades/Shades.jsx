import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const ShadesSection = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchShades = async () => {
      try {
        const response = await getProducts({ category: "Shades", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load shades", "Please try again later");
      }
    };
    fetchShades();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="Stylish Shades"
      subtitle="Trendy eyewear for every look"
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default ShadesSection;