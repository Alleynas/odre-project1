import React, { useState } from 'react';
import Avatar3D from './Avatar3D';
import { X, Camera, Sparkles } from 'lucide-react';

const Avatar3DPage = ({ onClose, product }) => {
  const [gender, setGender] = useState('male');
  const [products, setProducts] = useState([]);

  // Sample products for attachment
  const availableProducts = [
    { id: 1, name: 'Sunglasses', type: 'glasses', modelUrl: null },
    { id: 2, name: 'Watch', type: 'watch', modelUrl: null },
    { id: 3, name: 'Handbag', type: 'bag', modelUrl: null },
    { id: 4, name: 'Sneakers', type: 'shoes', modelUrl: null }
  ];

  const toggleProduct = (product) => {
    setProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6" />
          <h1 className="text-2xl font-bold">3D Avatar Try-On</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Gender Selector */}
      <div className="absolute top-20 left-4 z-20 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Select Gender</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setGender('male')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              gender === 'male'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            👨 Male
          </button>
          <button
            onClick={() => setGender('female')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              gender === 'female'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            👩 Female
          </button>
        </div>
      </div>

      {/* Product Selector */}
      <div className="absolute top-20 right-4 z-20 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-xs">
        <h3 className="text-sm font-semibold mb-3 text-gray-700">Attach Products</h3>
        <div className="space-y-2">
          {availableProducts.map((prod) => {
            const isAttached = products.find(p => p.id === prod.id);
            return (
              <button
                key={prod.id}
                onClick={() => toggleProduct(prod)}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isAttached
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {isAttached ? '✓ ' : ''}{prod.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Avatar Canvas */}
      <div className="w-full h-full pt-16">
        <Avatar3D gender={gender} products={products} />
      </div>
    </div>
  );
};

export default Avatar3DPage;
