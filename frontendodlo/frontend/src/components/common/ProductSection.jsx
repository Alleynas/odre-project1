import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Star, ShoppingCart, Heart, Shuffle, Expand, Loader } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addToCart as addToCartAction, toggleWishlist as toggleWishlistAction } from "../../redux/orebiSlice";
import { useAddToCart, useAddToWishlist } from "../../api/internal";
import { useCountry } from "../../context/CountryContext"; 

const ProductSection = ({ title, subtitle, products, loading, className }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { wishlist, userInfo } = useSelector((state) => state.orebiReducer);
  const { addToCart } = useAddToCart();
  const { toggleWishlist } = useAddToWishlist();
  const { formatPrice, currentCountry } = useCountry();

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/100";
    // External URLs are returned as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  // FILTER PRODUCTS BY COUNTRY — BUT DON'T HIDE SECTION
  const filteredProducts = products?.filter(product => 
    !product.visibleIn || 
    product.visibleIn.length === 0 || 
    product.visibleIn.includes(currentCountry?.code || 'PK')
  ) || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const sliderRef = useRef(null);
  const [itemsPerSlide, setItemsPerSlide] = useState(4);
  
  useEffect(() => {
    const updateItemsPerSlide = () => {
      const width = window.innerWidth;
      setItemsPerSlide(width < 640 ? 1 : width < 768 ? 2 : width < 1024 ? 3 : 4);
    };
    updateItemsPerSlide();
    window.addEventListener('resize', updateItemsPerSlide);
    return () => window.removeEventListener('resize', updateItemsPerSlide);
  }, []);
  
  const shouldUseInfiniteScroll = filteredProducts.length > itemsPerSlide;
  const infiniteProducts = shouldUseInfiniteScroll 
    ? [...filteredProducts, ...filteredProducts, ...filteredProducts]
    : filteredProducts;

  const handleProductClick = (product) => navigate(`/product/${product._id}`);

  const handleAddToCart = async (product) => {
    try {
      const imageUrl = product.images?.[0] ? getImageUrl(product.images[0]) : "https://via.placeholder.com/100";
      
      // Always add to Redux cart (works for both logged-in and guest users)
      dispatch(addToCartAction({ ...product, _id: product._id, image: imageUrl, quantity: 1 }));
      
      // If user is logged in, also sync with backend
      if (userInfo) {
        try {
          await addToCart(product._id, 1, userInfo);
        } catch (error) {
          // If backend sync fails, item is still in local cart
          console.warn("Failed to sync cart with backend:", error);
        }
      }
      
      toast.success("Added to cart!");
    } catch (error) {
      // This should rarely happen now, but keep for safety
      toast.error(error.response?.data?.message || "Failed to add item to cart.");
    }
  };

  const handleToggleWishlist = async (product) => {
    try {
      const imageUrl = product.images?.[0] ? getImageUrl(product.images[0]) : "https://via.placeholder.com/100";
      await toggleWishlist(product._id, userInfo);
      dispatch(toggleWishlistAction({ ...product, _id: product._id, image: imageUrl }));
      toast.success("Wishlist updated!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Please login.");
    }
  };

  const moveToSlide = (index, withTransition = true) => {
    if (!sliderRef.current) return;
    sliderRef.current.style.transition = withTransition ? 'transform 0.5s ease-in-out' : 'none';
    sliderRef.current.style.transform = `translateX(-${(index * 100) / itemsPerSlide}%)`;
    setCurrentIndex(index);
  };

  const nextSlide = () => {
    if (isTransitioning || !shouldUseInfiniteScroll) {
      const max = Math.max(0, filteredProducts.length - itemsPerSlide);
      const next = Math.min(currentIndex + 1, max);
      setIsTransitioning(true);
      moveToSlide(next);
      setTimeout(() => setIsTransitioning(false), 500);
      return;
    }
    setIsTransitioning(true);
    const next = currentIndex + 1;
    moveToSlide(next);
    if (next >= filteredProducts.length * 2) {
      setTimeout(() => {
        moveToSlide(filteredProducts.length, false);
        setIsTransitioning(false);
      }, 500);
    } else {
      setTimeout(() => setIsTransitioning(false), 500);
    }
  };

  const prevSlide = () => {
    if (isTransitioning || !shouldUseInfiniteScroll) {
      const prev = Math.max(0, currentIndex - 1);
      setIsTransitioning(true);
      moveToSlide(prev);
      setTimeout(() => setIsTransitioning(false), 500);
      return;
    }
    setIsTransitioning(true);
    const prev = currentIndex - 1;
    if (prev < filteredProducts.length) {
      moveToSlide(filteredProducts.length * 2 - 1, false);
      setTimeout(() => {
        moveToSlide(filteredProducts.length * 2 - 2);
        setTimeout(() => setIsTransitioning(false), 500);
      }, 10);
    } else {
      moveToSlide(prev);
      setTimeout(() => setIsTransitioning(false), 500);
    }
  };

  useEffect(() => {
    if (shouldUseInfiniteScroll && filteredProducts.length > 0) {
      moveToSlide(filteredProducts.length, false);
    }
  }, [shouldUseInfiniteScroll, filteredProducts.length, itemsPerSlide]);

  useEffect(() => {
    if (!shouldUseInfiniteScroll || filteredProducts.length === 0) return;
    const interval = setInterval(() => !isTransitioning && nextSlide(), 4000);
    return () => clearInterval(interval);
  }, [shouldUseInfiniteScroll, isTransitioning, currentIndex, filteredProducts.length, itemsPerSlide]);

  const getCurrentSlideIndex = () => {
    if (!shouldUseInfiniteScroll || filteredProducts.length === 0) return Math.floor(currentIndex / itemsPerSlide);
    return Math.floor((currentIndex % filteredProducts.length) / itemsPerSlide);
  };

  const totalSlides = filteredProducts.length ? Math.ceil(filteredProducts.length / itemsPerSlide) : 1;

  if (loading) {
    return (
      <div className={`mb-8 md:mb-12 lg:mb-16 mx-auto max-w-[86rem] px-4 ${className || ""}`}>
        <div className="mb-6 md:mb-8 text-center">
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">{title}</h2>
          {subtitle && <p className="text-gray-600 text-sm md:text-base">{subtitle}</p>}
        </div>
        <div className="relative h-64 md:h-80 lg:h-96 flex items-center justify-center">
          <Loader className="w-10 h-10 animate-spin text-primeColor" />
        </div>
      </div>
    );
  }

  // SECTION HAMESHA DIKHE — BHALE HI PRODUCTS 0 HON
  return (
    <div className={`mb-8 md:mb-12 lg:mb-16 mx-auto max-w-[86rem] px-4 ${className || ""}`}>
      <div className="mb-6 md:mb-8 text-center">
        <h2 className="text-xl md:text-2xl lg:text-[39px] font-extrabold text-primeColor mb-2">{title}</h2>
        {subtitle && <p className="text-gray-600 text-sm md:text-lg">{subtitle}</p>}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No products available in your region.
        </div>
      ) : (
        <div className="relative">
          <div className="overflow-hidden rounded-xl md:rounded-2xl bg-gradient-to-b from-gray-50/30 to-transparent p-3 md:p-4 lg:p-6">
            <div ref={sliderRef} className="flex transition-transform duration-500 ease-in-out">
              {infiniteProducts.map((product, index) => {
                const isWishlisted = wishlist.some(p => p._id === product._id);
                const imageUrl = product.images?.[0] ? getImageUrl(product.images[0]) : "https://via.placeholder.com/400?text=No+Image";

                return (
                  <div key={`${product._id}-${index}`} className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0 px-1 md:px-2">
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-sm hover:shadow-lg border border-gray-100/50 transition-all duration-300 overflow-hidden group hover:-translate-y-1 md:hover:-translate-y-2 hover:bg-white">
                      <div className="relative overflow-hidden cursor-pointer" onClick={() => handleProductClick(product)}>
                        <img 
                          src={imageUrl} 
                          alt={product.name} 
                          className="w-full h-48 md:h-56 lg:h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => e.target.src = "https://via.placeholder.com/400?text=No+Image"}
                        />
                        <div className="absolute top-2 md:top-4 right-2 md:right-4 flex flex-col gap-2 md:gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                          <button className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105" onClick={(e) => { e.stopPropagation(); handleToggleWishlist(product); }}>
                            <Heart className={`w-3.5 h-3.5 md:w-4 md:h-4 ${isWishlisted ? "text-primeColor fill-current" : "text-gray-600"}`} />
                          </button>
                          <button className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105" onClick={(e) => e.stopPropagation()}>
                            <Shuffle className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
                          </button>
                          <button className="bg-white/90 backdrop-blur-sm p-2 md:p-2.5 rounded-full shadow-sm hover:shadow-md border border-gray-100/50 hover:bg-white transition-all duration-200 hover:scale-105" onClick={(e) => e.stopPropagation()}>
                            <Expand className="w-3.5 h-3.5 md:w-4 md:h-4 text-gray-600" />
                          </button>
                        </div>
                      </div>
                      <div className="p-3 md:p-4 lg:p-5 cursor-pointer" onClick={() => handleProductClick(product)}>
                        <h3 className="font-semibold text-gray-800 mb-2 md:mb-3 line-clamp-2 h-10 md:h-12 leading-tight text-sm md:text-base">{product.name}</h3>
                        <div className="flex items-center gap-1 mb-2 md:mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3 h-3 md:w-3.5 md:h-3.5 ${i < Math.floor(product.averageRating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                          ))}
                          <span className="text-xs text-gray-500 ml-1 md:ml-1.5">({product.reviews?.length || 0})</span>
                        </div>
                        <div className="flex items-center gap-2 mb-3 md:mb-4">
                          <span className="text-lg md:text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>
                          {product.originalPrice > product.price && (
                            <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                          )}
                        </div>
                        <button
                          className="w-full border border-primeColor text-primeColor py-2 md:py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 hover:bg-primeColor hover:text-white duration-300 text-sm md:text-base"
                          onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                        >
                          <ShoppingCart className="w-3.5 h-3.5 md:w-4 md:h-4" /> Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {shouldUseInfiniteScroll && (
            <>
              <button onClick={prevSlide} className="absolute -left-1 md:-left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-lg rounded-full p-2 md:p-3 hover:bg-white transition-all duration-300 hover:scale-105 border border-gray-100/50" disabled={isTransitioning}>
                <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
              </button>
              <button onClick={nextSlide} className="absolute -right-1 md:-right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-lg rounded-full p-2 md:p-3 hover:bg-white transition-all duration-300 hover:scale-105 border border-gray-100/50" disabled={isTransitioning}>
                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
              </button>
            </>
          )}

          {!shouldUseInfiniteScroll && filteredProducts.length > itemsPerSlide && (
            <>
              <button onClick={prevSlide} className="absolute -left-1 md:-left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-lg rounded-full p-2 md:p-3 hover:bg-white transition-all duration-300 hover:scale-105 border border-gray-100/50" disabled={isTransitioning || currentIndex === 0}>
                <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
              </button>
              <button onClick={nextSlide} className="absolute -right-1 md:-right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm shadow-lg rounded-full p-2 md:p-3 hover:bg-white transition-all duration-300 hover:scale-105 border border-gray-100/50" disabled={isTransitioning || currentIndex >= filteredProducts.length - itemsPerSlide}>
                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-gray-700" />
              </button>
            </>
          )}
        </div>
      )}

      {shouldUseInfiniteScroll && totalSlides > 1 && (
        <div className="flex justify-center mt-6 md:mt-8 gap-1.5 md:gap-2">
          {[...Array(totalSlides)].map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (!isTransitioning) {
                  setIsTransitioning(true);
                  moveToSlide(filteredProducts.length + (index * itemsPerSlide));
                  setTimeout(() => setIsTransitioning(false), 500);
                }
              }}
              className={`w-1.5 h-1.5 md:w-3 md:h-3 rounded-full transition-all duration-300 ${index === getCurrentSlideIndex() ? "bg-primeColor scale-125 shadow-sm" : "bg-gray-300 hover:bg-gray-400"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSection;