import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";

import { useToast } from '../../../context/ToastContext';

const AccessoriesSection = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  
  // ✅ ADD THIS:
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        const response = await getProducts({ category: "Accessories", limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) { // ✅ FIXED: Renamed from 'error' to 'err'
        // ❌ OLD: toast.error("Could not fetch accessories.");
        // ✅ NEW:
        showError("Failed to load accessories", "Please try again later");
      }
    };

    fetchAccessories();
  }, [getProducts, showError]); // ✅ Added showError to dependencies

  return (
    <ProductSection
      title="Accessories"
      subtitle="Trendy essentials for every style"
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default AccessoriesSection;