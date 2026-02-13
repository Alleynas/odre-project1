import React, { useState, useMemo } from 'react';
import { useCountry } from '../../../../context/CountryContext'; // ADD THIS
import ProductCard from '../productcard/ProductCard';

const ProductList = ({ products, viewMode = 'grid' }) => {
  const { currentCountry } = useCountry(); // GET USER COUNTRY
  const [sortBy, setSortBy] = useState('default');

  const filteredAndSortedProducts = useMemo(() => {
    // 1. FILTER BY COUNTRY
const countryFiltered = products.filter(product => {
    const code = currentCountry?.code || 'PK';
    
    // ✅ CORRECT ARRAY CHECK
    if (!product.visibleIn || product.visibleIn.length === 0) {
        return true; // Show if no restriction
    }
    
    // ✅ MATCH country code in array
    return product.visibleIn.includes(code);
});

    // 2. SORT
    let sorted = [...countryFiltered];
    switch(sortBy) {
      case 'priceLow': return sorted.sort((a, b) => a.price - b.price);
      case 'priceHigh': return sorted.sort((a, b) => b.price - a.price);
      case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
      case 'newest': return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'name': return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default: return sorted;
    }
  }, [products, sortBy, currentCountry]);

  return (
    <div className="rightContent w-full lg:w-4/5 py-3">
      {/* Controls */}
      <div className="bg-gray-100 p-2 w-full mb-4 rounded-md flex items-center justify-between sticky top-[135px] z-[99]">
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="...">
          {/* options */}
        </select>
        <div className="text-sm text-gray-600">
          Showing {filteredAndSortedProducts.length} products
        </div>
      </div>

      {/* Products */}
      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
        {filteredAndSortedProducts.length > 0 ? (
          filteredAndSortedProducts.map(product => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <div className="col-span-full text-center py-16">
            <h3 className="text-lg font-semibold text-gray-600">
              No products available in {currentCountry?.name || 'your country'}
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;