import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const FootwearSection = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchFootwear = async () => {
      try {
        const response = await getProducts({ category: "Footwear", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load footwear", "Please try again later");
      }
    };
    fetchFootwear();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="Trendy Footwear"
      subtitle="Step up your style game"
      products={products}
      loading={loading}
    />
  );
};

export default FootwearSection;