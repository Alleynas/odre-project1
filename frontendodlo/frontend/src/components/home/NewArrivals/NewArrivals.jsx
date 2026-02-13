import React, { useState, useEffect } from "react";
import ProductSection from "../../common/ProductSection";
import { useGetProducts } from "../../../api/internal";
import { useToast } from '../../../context/ToastContext';

const NewArrivals = () => {
  const [products, setProducts] = useState([]);
  const { getProducts, loading } = useGetProducts();
  const { error: showError } = useToast();

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const response = await getProducts({ sort: 'newest', limit: 12 });
        if (response.success) {
          const inStockProducts = response.products
            .filter(p => p.inStock === true)
            .slice(0, 8);
          setProducts(inStockProducts);
        }
      } catch (err) {
        showError("Failed to load new arrivals", "Please try again later");
      }
    };
    fetchNewArrivals();
  }, [getProducts, showError]);

  return (
    <ProductSection
      title="New Arrivals"
      subtitle="Do not miss the current offers until the end of March."
      products={products}
      loading={loading}
      className="mt-8 lg:mt-12"
    />
  );
};

export default NewArrivals;