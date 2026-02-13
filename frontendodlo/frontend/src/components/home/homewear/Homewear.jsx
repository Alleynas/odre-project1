import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const HomewearSection = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchHomewear = async () => {
      try {
        const response = await getProducts({ category: "Homewear", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load homewear", "Please try again later");
      }
    };
    fetchHomewear();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="Homewear"
      subtitle="Upgrade your space with stylish essentials"
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default HomewearSection;