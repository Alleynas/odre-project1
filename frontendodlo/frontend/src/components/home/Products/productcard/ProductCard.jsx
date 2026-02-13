import React, { useState, useEffect } from 'react'; // ✅ React hooks
import { Link } from 'react-router-dom'; // ✅ Link component
import { Star, ShoppingCart, Heart, Shuffle, Expand } from 'lucide-react';
import { useCountry } from '../../../../context/CountryContext'; // ✅ sirf useCountry
import { useGetActiveDiscounts } from '../../../../api/internal';

const ProductCard = ({ product, onAddToCart, onToggleWishlist, isWishlisted }) => {
  const { formatPrice, currentCountry } = useCountry();
  const [imageError, setImageError] = useState(false);
  const [activeDiscounts, setActiveDiscounts] = useState([]);

  const { getActiveDiscounts } = useGetActiveDiscounts();

  useEffect(() => {
    const loadDiscounts = async () => {
      const discounts = await getActiveDiscounts();
      setActiveDiscounts(discounts);
    };
    loadDiscounts();
  }, [getActiveDiscounts]);

  const getCurrentPrice = () => {
    if (!currentCountry?.code) return product.price || 0;
    const code = currentCountry.code;
    const countryPrice = product.pricing?.[code]?.price;
    return countryPrice !== undefined && countryPrice !== null ? countryPrice : product.price || 0;
  };

  const getCurrentOriginalPrice = () => {
    if (!currentCountry?.code) return product.originalPrice || 0;
    const code = currentCountry.code;
    const countryOrig = product.pricing?.[code]?.originalPrice;
    return countryOrig !== undefined && countryOrig !== null ? countryOrig : product.originalPrice || 0;
  };

  const getProductDiscountPercentage = () => {
    const currentPrice = getCurrentPrice();
    const originalPrice = getCurrentOriginalPrice();
    if (originalPrice > currentPrice) {
      return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    }
    return 0;
  };

  const getGlobalDiscount = () => {
    const countryCode = currentCountry?.code;
    return activeDiscounts.find(d =>
      d.isActive &&
      new Date(d.startDate) <= new Date() &&
      new Date() <= new Date(d.endDate) &&
      (d.country === 'ALL' || d.country === countryCode) &&
      (!d.category || d.category === product.category)
    );
  };

  const getFinalPrice = () => {
    let price = getCurrentPrice();
    const globalDiscount = getGlobalDiscount();
    if (globalDiscount) {
      price = price * (1 - globalDiscount.percentage / 100);
    }
    return price;
  };

  const getTotalDiscountPercentage = () => {
    let total = getProductDiscountPercentage();
    const globalDiscount = getGlobalDiscount();
    if (globalDiscount) total += globalDiscount.percentage;
    return total;
  };

  const hasAnyDiscount = () => {
    return getProductDiscountPercentage() > 0 || !!getGlobalDiscount();
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/400?text=No+Image";
    // Handle any external URLs
    if (imagePath.includes('http://') || imagePath.includes('https://')) return imagePath;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath}`;
  };

  const imageUrl = (product.images && product.images.length > 0)
    ? getImageUrl(product.images[0])
    : (product.image ? getImageUrl(product.image) : "https://via.placeholder.com/400?text=No+Image");

  const finalPrice = getFinalPrice();
  const totalDiscount = getTotalDiscountPercentage();
  const globalDiscount = getGlobalDiscount();

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-sm hover:shadow-lg border border-gray-100/50 transition-all duration-300 overflow-hidden group hover:-translate-y-1 md:hover:-translate-y-2 hover:bg-white h-full flex flex-col">
      {/* Image Section */}
      <div className="relative overflow-hidden">
        <Link to={`/product/${product._id}`} className="block">
          <img 
            src={imageError ? "https://via.placeholder.com/400?text=No+Image" : imageUrl}
            alt={product.name}
            onError={() => setImageError(true)}
            className="w-full h-48 md:h-56 lg:h-64 object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Discount Badge */}
        {hasAnyDiscount() && (
          <div className="absolute top-2 md:top-4 left-2 md:left-4">
            <span className={`${globalDiscount ? 'bg-green-500' : 'bg-red-500'} text-white text-xs md:text-sm font-bold px-2 md:px-3 py-1 rounded-full shadow-sm`}>
              {globalDiscount ? `EID ${totalDiscount}% OFF` : `${totalDiscount}% OFF`}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="absolute top-2 md:top-4 right-2 md:right-4 flex flex-col gap-2 md:gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
          <button 
            className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105"
            onClick={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
              onToggleWishlist(product); 
            }}
          >
            <Heart className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isWishlisted ? "text-primeColor fill-current" : "text-gray-600"}`} />
          </button>
          <button 
            className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          >
            <Shuffle className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
          </button>
          <Link to={`/product/${product._id}`}>
            <button 
              className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105"
              onClick={(e) => e.stopPropagation()}
            >
              <Expand className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
            </button>
          </Link>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3 md:p-4 lg:p-5 flex flex-col flex-grow">
        {/* Category Badge */}
        <div className="mb-2">
          <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">
            {product.category?.toUpperCase() || 'PRODUCT'}
          </span>
        </div>

        {/* Product Name */}
        <Link to={`/product/${product._id}`} className="block">
          <h3 className="font-semibold text-gray-800 mb-2 md:mb-3 line-clamp-2 h-10 md:h-12 leading-tight text-sm md:text-base hover:text-primeColor transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2 md:mb-3">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={`w-3 h-3 md:w-3.5 md:h-3.5 ${i < Math.floor(product.averageRating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} 
            />
          ))}
          <span className="text-xs text-gray-500 ml-1 md:ml-1.5">
            ({product.reviews?.length || 0})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-2 md:mb-3">
          <span className="text-lg md:text-xl font-bold text-gray-900">
            {formatPrice(finalPrice)}
          </span>
          {getCurrentOriginalPrice() > finalPrice && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(getCurrentOriginalPrice())}
            </span>
          )}
        </div>

        {/* Country Info */}
        {currentCountry && (
          <div className="mb-2 md:mb-3">
            <p className="text-xs text-gray-600 flex items-center gap-1">
              <span className="text-sm">{currentCountry.flag}</span>
              <span>Prices in {currentCountry.currency.code}</span>
            </p>
            {product.pricing?.[currentCountry.code]?.shipping > 0 && (
              <p className="text-xs text-green-600">
                + {formatPrice(product.pricing[currentCountry.code].shipping)} shipping
              </p>
            )}
          </div>
        )}

        {/* Global Discount Alert */}
        {globalDiscount?.country === 'ALL' && (
          <div className="bg-yellow-50 border border-yellow-400 rounded-lg p-2 mb-3 text-center">
            <p className="text-yellow-700 font-semibold text-xs">
              {globalDiscount.name || 'Eid Sale'} Active!
            </p>
          </div>
        )}

        {/* Add to Cart Button */}
        <div className="mt-auto">
          <button
            className={`w-full border border-primeColor 
              ${product.inStock ? "text-primeColor hover:bg-primeColor hover:text-white" : "text-gray-400 border-gray-300"} 
              py-2 md:py-2.5 rounded-lg font-medium transition-colors 
              flex items-center justify-center gap-2
              duration-300 text-sm md:text-base
              disabled:opacity-50 disabled:cursor-not-allowed`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToCart(product);
            }}
            disabled={!product.inStock}
          >
            {product.inStock && (
              <ShoppingCart className="w-3.5 h-3.5 md:w-4 md:h-4" />
            )}
            {product.inStock ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;