import React, { useState } from "react";
import { X, Download, Share2, Loader } from "lucide-react";
import toast from "react-hot-toast";

export default function TryOnModal({ url, onClose }) {
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `tryon-result-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      toast.success("Image downloaded!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download image");
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        const response = await fetch(url);
        const blob = await response.blob();
        const file = new File([blob], "tryon-result.png", { type: "image/png" });
        await navigator.share({
          title: "My Virtual Try-On Result",
          files: [file],
        });
        toast.success("Shared successfully!");
      } else {
        // Fallback: copy URL to clipboard
        await navigator.clipboard.writeText(url);
        toast.success("Image URL copied to clipboard!");
      }
    } catch (error) {
      console.error("Share error:", error);
      toast.error("Failed to share");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-85 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Your Try-On Result
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Image */}
        <div className="relative bg-gray-100 rounded-xl overflow-hidden mb-6">
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader className="w-8 h-8 animate-spin text-[#663f80]" />
            </div>
          )}
          {imageError ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">Failed to load image</p>
            </div>
          ) : (
            <img
              src={url}
              alt="Try-on result"
              className="w-full h-auto"
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
              style={{ display: imageLoading ? "none" : "block" }}
            />
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#663f80] text-white rounded-lg font-medium hover:bg-[#52326b] transition-colors"
          >
            <Download className="w-5 h-5" />
            Download
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border-2 border-[#663f80] text-[#663f80] rounded-lg font-medium hover:bg-[#663f80]/5 transition-colors"
          >
            <Share2 className="w-5 h-5" />
            Share
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <strong>Tip:</strong> This is a demo result. For production, the AI models
            (IP-Adapter, CartoonGAN, TryOnDiffusion) will provide more realistic results.
          </p>
        </div>
      </div>
    </div>
  );
}

