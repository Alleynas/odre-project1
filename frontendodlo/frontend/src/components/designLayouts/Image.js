import React, { useState } from "react";

const Image = ({ imgSrc, className, alt = "Image" }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const getImageUrl = (src) => {
    if (!src) return null;

    console.log("🖼️ Processing image src:", src);

    // ✅ Priority 1: Full HTTP/HTTPS URL (including any external URLs)
    if (src.includes('http://') || src.includes('https://')) {
        console.log("✅ External URL detected:", src);
        return src;
    }

    // ✅ Priority 2: Full HTTP/HTTPS URL
    if (src.startsWith("http://") || src.startsWith("https://")) {
        console.log("✅ Full URL detected:", src);
        return src;
    }

    // ✅ Priority 3: Blob URLs (local preview during upload)
    if (src.startsWith("blob:")) {
        console.log("✅ Blob URL detected (local preview):", src);
        return src;
    }

    // ✅ Priority 4: Static assets
    if (src.startsWith("/static/") || src.startsWith("static/")) {
        console.log("✅ Static asset:", src);
        return src;
    }

    // ⚠️ Legacy local images (for backward compatibility only)
    const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8080";
    const cleanSrc = src.replace(/^\/+/, "");
    const finalUrl = cleanSrc.startsWith("uploads/") 
        ? `${backendUrl}/${cleanSrc}` 
        : `${backendUrl}/uploads/${cleanSrc}`;
    
    console.log("⚠️ Legacy local image (old data):", finalUrl);
    return finalUrl;
  };

  const imageUrl = getImageUrl(imgSrc);

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
    console.log("✅ Image loaded successfully");
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
    console.error(" Failed to load image:", imageUrl);
  };

  if (!imageUrl) {
    return (
      <div className={`${className} bg-gray-200 flex items-center justify-center`}>
        <span className="text-gray-500 text-sm">No Image</span>
      </div>
    );
  }

  if (imageError) {
    return (
      <div className={`${className} bg-purple-50 border  flex flex-col items-center justify-center p-2`}>
        <div className="text-primeColor text-xs font-medium">Image Not Found</div>
        {/* <div className="text-gray-500 text-xs mt-1 text-center break-all">
          {imageUrl.length > 50 ? `${imageUrl.substring(0, 50)}...` : imageUrl}
        </div> */}
      </div>
    );
  }

  return (
    <div className="relative">
      {imageLoading && (
        <div className={`${className} bg-gray-100 flex items-center justify-center animate-pulse absolute inset-0 z-10`}>
          <div className="text-gray-400 text-sm">Loading...</div>
        </div>
      )}
      <img
        className={`${className} ${imageLoading ? "opacity-0" : "opacity-100"} transition-opacity duration-200`}
        src={imageUrl}
        alt={alt}
        onLoad={handleImageLoad}
        onError={handleImageError}
        loading="lazy"
      />
    </div>
  );
};

export default Image;