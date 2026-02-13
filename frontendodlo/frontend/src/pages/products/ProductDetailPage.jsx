import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProductDetail from '../../components/home/Products/ProductDetail';
import { useGetProductById } from '../../api/internal';
import { Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);

  const { getProductById, loading } = useGetProductById();

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/500?text=No+Image';
    // External URLs are returned as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `http://localhost:8080${imagePath}`;
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        console.log('🔍 Fetching product ID:', id);
        const response = await getProductById(id);
        
        console.log('📦 API Response:', response);
        
        if (response.success) {
          const foundProduct = response.product;
          
          console.log('🎯 Raw Product Data:', foundProduct);
          console.log('🔧 tryOnEnabled from API:', foundProduct.tryOnEnabled);
          console.log('🔄 images360 from API:', foundProduct.images360);

          const formattedImages = (foundProduct.images || []).map(imgPath => getImageUrl(imgPath));

          // 🆕 Format 360° images
          const formatted360Images = (foundProduct.images360 || []).map(img => ({
            url: getImageUrl(img.url || img),
            public_id: img.public_id || ''
          }));

          const transformedProduct = {
            id: foundProduct._id,
            _id: foundProduct._id,
            name: foundProduct.name,
            brand: foundProduct.brand,
            price: foundProduct.price,
            originalPrice: foundProduct.originalPrice,
            rating: foundProduct.averageRating,
            averageRating: foundProduct.averageRating,
            reviews: foundProduct.reviews || [],
            inStock: foundProduct.inStock,
            images: formattedImages.length > 0 ? formattedImages : ['https://via.placeholder.com/500?text=No+Image'],
            images360: formatted360Images, // 🆕 ADD 360° IMAGES
            description: foundProduct.description,
            tryOnEnabled: foundProduct.tryOnEnabled || false,
            features: [
              `${foundProduct.brand} original product`,
              "Premium quality materials",
              "Fast delivery available",
            ],
            specifications: {
              "Brand": foundProduct.brand,
              "Category": foundProduct.category,
              "Stock Status": foundProduct.inStock ? "In Stock" : "Out of Stock",
              "Color Options": "Black, Brown, Tan"
            }
          };
          
          console.log('✅ Transformed Product:', {
            name: transformedProduct.name,
            tryOnEnabled: transformedProduct.tryOnEnabled,
            images360Count: transformedProduct.images360.length
          });
          
          setProduct(transformedProduct);
        } else {
          toast.error('Product not found.');
          navigate('/products');
        }
      } catch (error) {
        console.error('❌ Error fetching product:', error);
        toast.error("Failed to fetch product details.");
        navigate('/products');
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, navigate, getProductById]);

  if (loading || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader className="animate-spin text-primeColor w-16 h-16 mx-auto mb-4" />
          <div className="text-xl text-gray-600">Loading product details...</div>
        </div>
      </div>
    );
  }

  return <ProductDetail product={product} />;
};

export default ProductDetailPage;