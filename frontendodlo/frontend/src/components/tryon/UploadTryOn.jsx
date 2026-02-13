import React, { useState } from "react";
import axios from "axios";
import "./tryon.css";

const UploadTryOn = ({ productImage, productName, onClose }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert("Please select an image!");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      // ✅ Step 1: Upload image
      const backendUrl = process.env.REACT_APP_BACKEND_URL || "http://localhost:8080";
      const uploadRes = await axios.post(
        `${backendUrl}/api/tryon/upload`,
        formData,
        { 
          headers: { 
            "Content-Type": "multipart/form-data" 
          },
          withCredentials: true
        }
      );

      // ✅ FIXED: Handle response structure properly
      if (!uploadRes.data.success || !uploadRes.data.imageUrl) {
        throw new Error(uploadRes.data.error || "Upload failed - invalid response");
      }

      console.log("✅ Upload successful:", uploadRes.data);
      
      // ✅ Step 2: Process try-on (CRITICAL FIX - was missing!)
      console.log("🔄 Starting try-on processing...");
      
      // Use product image if available, otherwise default to dress.png
      // Extract filename from product image URL or use default
      let garmentItem = "dress.png"; // Default
      if (productImage) {
        // Try to extract garment type from product image filename
        const imageUrl = productImage.includes('http') ? productImage : `${backendUrl}${productImage}`;
        const imageName = imageUrl.split('/').pop() || '';
        // If product image exists, use it; otherwise use default
        garmentItem = imageName || "dress.png";
      }
      
      console.log("👗 Using garment:", garmentItem);
      
      const processRes = await axios.post(
        `${backendUrl}/api/tryon/process`,
        {
          filename: uploadRes.data.filename,
          imageUrl: uploadRes.data.imageUrl, // Local file URL
          item: garmentItem, // Use product-specific garment or default
          productImage: productImage // Pass product image for reference
        },
        {
          headers: {
            "Content-Type": "application/json"
          },
          withCredentials: true,
          timeout: 60000 // 60 second timeout for processing
        }
      );

      if (processRes.data.success && processRes.data.url) {
        console.log("✅ Try-on processing successful:", processRes.data);
        // Display the processed result
        setResult(processRes.data.url);
      } else {
        throw new Error(processRes.data.error || "Try-on processing failed");
      }
    } catch (err) {
      console.error("❌ Error:", err);
      const errorMessage = err.response?.data?.error || err.message || "Upload/Processing failed";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tryon-popup">
      {productName && (
        <p className="text-sm text-gray-600 mb-2">Trying on: <strong>{productName}</strong></p>
      )}
      <h1 className="tryon-title">Virtual Try-On</h1>

      {/* Upload Box */}
      <div className="tryon-upload-box">
        {preview ? (
          <img src={preview} className="tryon-preview" alt="preview" />
        ) : (
          <p className="tryon-placeholder">Upload Your Photo</p>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        type="file"
        id="file-input"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: "none" }}
      />

      {/* Upload Button */}
      <button
        type="button"
        className="tryon-upload-btn"
        onClick={() => document.getElementById("file-input").click()}
      >
        Select Image
      </button>

      <button
        type="button"
        className="tryon-process-btn"
        onClick={handleUpload}
        disabled={loading || !selectedFile}
      >
        {loading ? "Processing..." : "Upload"}
      </button>

      {result && (
        <div className="tryon-output">
          <h3>Result:</h3>
          <img src={result} alt="result" className="tryon-result-img" />
        </div>
      )}
    </div>
  );
};

export default UploadTryOn;
