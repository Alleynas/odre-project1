import React, { useState } from "react";
import CameraUpload from "./components/CameraUpload";
import TryOnButtons from "./components/TryOnButtons";

function App() {
  const [resultImage, setResultImage] = useState(null);
  const [modelType, setModelType] = useState("glasses");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImagesSelected = async (userImage, itemImage) => {
    setLoading(true);
    setError(null);
    setResultImage(null);

    try {
      // Validate images
      if (!userImage) {
        throw new Error("Please upload your photo");
      }
      
      if (modelType !== "avatar" && !itemImage) {
        throw new Error("Please upload an item image");
      }

      const formData = new FormData();
      formData.append("userImage", userImage);
      if (itemImage) {
        formData.append("itemImage", itemImage);
      }
      formData.append("modelType", modelType);

      const res = await fetch("http://localhost:8080/tryon", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error: ${res.status}`);
      }

      if (!data.resultImage) {
        throw new Error("No result image received from server");
      }

      setResultImage(data.resultImage);
    } catch (err) {
      setError(err.message || "Upload failed. Please try again.");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ color: "#333", marginBottom: "30px" }}>AI Multi-Model Try-On System</h1>
      
      <TryOnButtons onSelectModel={setModelType} />
      
      <div style={{ margin: "20px 0" }}>
        <p style={{ fontSize: "18px", fontWeight: "bold", color: "#666" }}>
          Selected Model: <span style={{ color: "#007bff" }}>{modelType.toUpperCase()}</span>
        </p>
      </div>

      <CameraUpload onImagesSelected={handleImagesSelected} />

      {loading && (
        <div style={{ margin: "20px", fontSize: "18px", color: "#007bff" }}>
          Processing your try-on... Please wait...
        </div>
      )}

      {error && (
        <div style={{ margin: "20px", padding: "10px", backgroundColor: "#f8d7da", color: "#721c24", borderRadius: "5px" }}>
          Error: {error}
        </div>
      )}

      {resultImage && (
        <div style={{ marginTop: "30px" }}>
          <h2 style={{ marginBottom: "15px", color: "#333" }}>Try-On Result:</h2>
          <img
            src={resultImage}
            alt="Try-On Result"
            style={{
              maxWidth: "500px",
              width: "100%",
              height: "auto",
              borderRadius: "10px",
              boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
            }}
          />
        </div>
      )}
    </div>
  );
}

export default App;

