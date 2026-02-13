import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Star, Heart, Share2, ShoppingCart, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart as addToCartAction, toggleWishlist as toggleWishlistAction } from '../../../redux/orebiSlice';
import { useAddToCart, useAddToWishlist } from '../../../api/internal';
import { useCountry } from '../../../context/CountryContext';
import Image from '../../designLayouts/Image';
import React360Viewer from 'react-360-view'; // 🆕 360° VIEWER IMPORT
import UploadTryOn from '../../tryon/UploadTryOn';
import Avatar3DPage from '../../avatar3D/Avatar3DPage';

const ProductDetail = ({ product }) => {
  const dispatch = useDispatch();
  const { wishlist, userInfo } = useSelector((state) => state.orebiReducer);
  const { addToCart } = useAddToCart();
  const { toggleWishlist } = useAddToWishlist();
  const { formatPrice, currentCountry } = useCountry();

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/100";
    // Handle any external URLs
    if (imagePath.includes('http://') || imagePath.includes('https://')) return imagePath;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("Black");
  const [showImageModal, setShowImageModal] = useState(false);
  const [showTryOnModal, setShowTryOnModal] = useState(false);
  const [show3DAvatar, setShow3DAvatar] = useState(false); // 🆕 3D Avatar modal
  const [activeTab, setActiveTab] = useState("description");
  const [show360View, setShow360View] = useState(false); // 🆕 360° VIEW STATE

  // ✅ SAFE PRODUCT DATA MAPPING with explicit tryOnEnabled
  const productData = useMemo(() => ({
    ...product,
    id: product._id || product.id,
    _id: product._id || product.id,
    tryOnEnabled: Boolean(product.tryOnEnabled),
    images360: product.images360 || [] // 🆕 360° IMAGES
  }), [product]);

  // ✅ DEBUG LOG - Check product data on mount/update
  useEffect(() => {
    console.log('🎯 ProductDetail Loaded:', {
      name: productData.name,
      tryOnEnabled: productData.tryOnEnabled,
      has360Images: productData.images360.length > 0,
      images360Count: productData.images360.length
    });
  }, [productData, product]);

  if (!productData || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading product...</p>
      </div>
    );
  }

  const isWishlisted = wishlist.some(p => p._id === productData.id || p._id === productData._id);

  const handleAddToCart = async () => {
    try {
      const imageUrl = productData.images?.[0] ? getImageUrl(productData.images[0]) : "https://via.placeholder.com/100";
      
      // Always add to Redux cart (works for both logged-in and guest users)
      dispatch(
        addToCartAction({
          _id: productData.id,
          name: productData.name,
          quantity: 1,
          image: imageUrl,
          price: productData.price,
          colors: selectedColor,
        })
      );
      
      // If user is logged in, also sync with backend
      if (userInfo) {
        try {
          await addToCart(productData.id, 1, userInfo);
        } catch (error) {
          // If backend sync fails, item is still in local cart
          console.warn("Failed to sync cart with backend:", error);
        }
      }
      
      toast.success("Added to cart!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add");
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await toggleWishlist(productData.id, userInfo);
      dispatch(toggleWishlistAction({ ...productData, _id: productData.id, image: productData.images[0] }));
      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
    } catch (error) {
      toast.error("Wishlist error");
    }
  };

  const renderStars = (rating) => [...Array(5)].map((_, i) => (
    <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
  ));

  const nextImage = () => setSelectedImage((prev) => (prev + 1) % productData.images.length);
  const prevImage = () => setSelectedImage((prev) => (prev - 1 + productData.images.length) % productData.images.length);

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Country Badge */}
        {currentCountry && (
          <div className="mb-6 flex items-center gap-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
            <span className="text-xl">{currentCountry.flag}</span>
            <span className="text-sm text-gray-600">
              Shopping in {currentCountry.name} • Prices in {currentCountry.currency.code}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Image Gallery */}
          <div className="space-y-4">
            {/* 🆕 360° VIEW TOGGLE BUTTONS */}
            {productData.images360.length > 0 && (
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => setShow360View(false)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                    !show360View 
                      ? 'bg-[#663f80] text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  📸 Photos
                </button>
                <button
                  onClick={() => setShow360View(true)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                    show360View 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  🔄 360° View
                </button>
              </div>
            )}

            {/* 🆕 CONDITIONAL RENDERING: 360° VIEW OR REGULAR IMAGES */}
            {show360View && productData.images360.length > 0 ? (
              // 360° INTERACTIVE VIEW
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border-2 border-purple-200">
                <h3 className="text-lg font-bold text-purple-800 mb-3 flex items-center gap-2">
                  <span className="text-2xl">🔄</span>
                  360° Interactive View
                </h3>
                <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                  <React360Viewer
                    amount={productData.images360.length}
                    imagePath={productData.images360[0].url}
                    fileName="{index}.jpg"
                    spinReverse
                    autoplay={false}
                    buttonClass="hidden"
                    hotspotClass="custom-360-hotspot"
                  />
                </div>
                <p className="text-sm text-purple-600 mt-3 text-center animate-pulse">
                  👆 Drag karein ya swipe karein 360° view ke liye
                </p>
              </div>
            ) : (
              // REGULAR IMAGE GALLERY
              <>
                <div className="relative group bg-gray-50 rounded-xl overflow-hidden">
                  <Image 
                    imgSrc={productData.images[selectedImage]} 
                    className="w-full h-96 lg:h-[500px] object-contain cursor-pointer"
                    onClick={() => setShowImageModal(true)}
                  />
                  {productData.images.length > 1 && (
                    <>
                      <button onClick={prevImage} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50">
                        <ChevronLeft className="w-5 h-5 text-gray-700" />
                      </button>
                      <button onClick={nextImage} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50">
                        <ChevronRight className="w-5 h-5 text-gray-700" />
                      </button>
                    </>
                  )}
                </div>

                {productData.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {productData.images.map((image, index) => (
                      <button 
                        key={index} 
                        onClick={() => setSelectedImage(index)} 
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage === index ? 'border-[#663f80] ring-2 ring-[#663f80]/20' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Image imgSrc={image} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">

            <div>
              <p className="text-[#663f80] font-medium text-sm">{productData.brand}</p>
              <h1 className="text-3xl font-bold text-gray-900 mt-1">{productData.name}</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">{renderStars(productData.averageRating || 4.5)}</div>
                <span className="text-sm text-gray-500">
                  {productData.averageRating || 4.5} ({productData.reviews?.length || 0} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-gray-900">{formatPrice(productData.price)}</span>
              {productData.originalPrice > productData.price && (
                <span className="text-lg text-gray-400 line-through">{formatPrice(productData.originalPrice)}</span>
              )}
            </div>

            {/* Color Selection */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Color</h3>
              <div className="flex gap-2">
                {(productData.specifications?.["Color Options"]?.split(', ') || ["Black", "Brown", "Tan"]).map((color) => (
                  <button 
                    key={color} 
                    onClick={() => setSelectedColor(color)} 
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                      selectedColor === color 
                        ? 'border-[#663f80] bg-[#663f80]/5 text-[#663f80]' 
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* ✅ TRY ON BUTTONS */}
            <div className="mt-8 space-y-3">
              <button
                onClick={() => setShowTryOnModal(true)}
                className="w-full py-4 rounded-2xl font-bold text-xl text-white shadow-2xl transform transition-all hover:scale-105 duration-300"
                style={{
                  background: "linear-gradient(135deg, #663f80 0%, #9b59b6 100%)",
                  boxShadow: "0 20px 40px rgba(102, 63, 128, 0.5)"
                }}
              >
                🔮 Try On (Virtual Fitting)
              </button>
              
              <button
                onClick={() => setShow3DAvatar(true)}
                className="w-full py-4 rounded-2xl font-bold text-xl text-white shadow-2xl transform transition-all hover:scale-105 duration-300"
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  boxShadow: "0 20px 40px rgba(102, 126, 234, 0.5)"
                }}
              >
                🎭 3D Avatar Try-On
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button 
                onClick={handleAddToCart} 
                disabled={!productData.inStock} 
                className={`w-full bg-[#663f80] text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                  productData.inStock ? 'hover:bg-[#52326b]' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Add to Cart</span>
              </button>
              
              <div className="flex gap-3">
                <button 
                  onClick={handleToggleWishlist} 
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border font-medium transition-all ${
                    isWishlisted ? 'border-[#663f80] text-[#663f80] bg-[#663f80]/5' : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  <span>Wishlist</span>
                </button>
                
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border border-gray-200 text-gray-700 hover:border-gray-300 transition-all font-medium">
                  <Share2 className="w-5 h-5" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="border-t pt-6 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#663f80]/10 flex items-center justify-center flex-shrink-0">
                    <Truck className="w-5 h-5 text-[#663f80]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Free Delivery</p>
                    <p className="text-xs text-gray-500">On orders over $50</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">2 Year Warranty</p>
                    <p className="text-xs text-gray-500">Quality guaranteed</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center flex-shrink-0">
                    <RotateCcw className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">30 Day Returns</p>
                    <p className="text-xs text-gray-500">Easy returns policy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-12">
          <div className="border-b border-gray-200">
            <nav className="flex gap-8">
              {['description', 'features', 'specifications', 'reviews'].map((tab) => (
                <button 
                  key={tab} 
                  onClick={() => setActiveTab(tab)} 
                  className={`py-3 px-1 border-b-2 font-medium text-sm capitalize transition-all ${
                    activeTab === tab ? 'border-[#663f80] text-[#663f80]' : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="py-6">
            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-gray-700 leading-relaxed">{productData.description}</p>
              </div>
            )}
            {activeTab === 'features' && (
              <div className="prose max-w-none">
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>High-quality materials</li>
                  <li>Durable construction</li>
                  <li>Modern design</li>
                </ul>
              </div>
            )}
            {activeTab === 'specifications' && (
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(productData.specifications || {}).map(([key, value]) => (
                  <div key={key} className="border-b pb-2">
                    <p className="text-sm font-medium text-gray-900">{key}</p>
                    <p className="text-sm text-gray-600">{value}</p>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {productData.reviews?.length > 0 ? (
                  productData.reviews.map((review, idx) => (
                    <div key={idx} className="border-b pb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">{renderStars(review.rating)}</div>
                        <span className="text-sm font-medium">{review.name}</span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No reviews yet</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* TRY ON MODAL */}
        {showTryOnModal && (
          <div className="fixed inset-0 bg-black bg-opacity-85 z-[10000] flex items-center justify-center p-4 overflow-y-auto" style={{ zIndex: 10000 }}>
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full my-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Virtual Try-On
                </h2>
                <button
                  onClick={() => setShowTryOnModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>
              <UploadTryOn
                productImage={productData.images?.[0]}
                productName={productData.name}
                onClose={() => setShowTryOnModal(false)}
              />
            </div>
          </div>
        )}

        {/* Image Modal */}
        {showImageModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="relative max-w-4xl max-h-full">
              <Image imgSrc={productData.images[selectedImage]} className="max-w-full max-h-[90vh] object-contain" />
              <button onClick={() => setShowImageModal(false)} className="absolute top-4 right-4 text-white bg-black/50 rounded-full p-2 hover:bg-black/70 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* 3D Avatar Modal */}
        {show3DAvatar && (
          <Avatar3DPage 
            onClose={() => setShow3DAvatar(false)}
            product={productData}
          />
        )}
      </div>
    </div>
  );
};

export default ProductDetail;